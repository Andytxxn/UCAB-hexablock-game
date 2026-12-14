import { IUseCase } from '@/application/ports/in/use-case';
import { ApplyMoveInput } from '@/application/use-cases/apply-move';
import { GetBestResultInput } from '@/application/use-cases/get-best-result';
import { RedoMoveInput } from '@/application/use-cases/redo-move';
import { SaveProgressInput } from '@/application/use-cases/save-progress';
import { StartGameInput } from '@/application/use-cases/start-game';
import { UndoMoveInput } from '@/application/use-cases/undo-move';
import { GameEvent, IGameEventVisitor } from '@/domain/engine/game-event';
import { Turn } from '@/domain/engine/game-rules';
import { IMatch } from '@/domain/engine/match';
import { IMove } from '@/domain/engine/move';
import { LevelDefinition } from '@/domain/levels/level-definition';

import { Frame, GameView } from './game-view';
import { Gesture } from './gesture';
import { IGestureMapper } from './gesture-mapper';
import { MatchOutcome } from './match-outcome';
import { MatchSummary } from './match-summary';
import { IStatePresenter } from './state-presenter';
import { IVariantModule } from './variant-module';

/** What the score panel shows as the best result when there is none yet. */
const NO_BEST = '–';

/**
 * The match screen's view model, written once for every variant. It holds the match StartGameUseCase
 * returns, and the level it started on, and plays it through the generic use cases. The variant's presenter and gesture mapper are its
 * only variant-specific parts, and its type parameters stay inside: outside it is an IVariantModule.
 *
 * It learns the match is over from the GameWon or GameLost of the played turn, never by asking the variant,
 * and then saves it once, keeping the final stats the save returns for the end-of-match summary. A save that
 * fails (no storage, e.g. SQLite on web) still ends the match, only with no summary: the logging aspect around
 * the save records the error. A match without a level (the endless games) that the player leaves while it
 * is still being played is saved too, through `saveUnfinished`, so its score is not lost; a match on a level
 * is not, since only finishing a level counts. To every view it adds one line to the score panel: the best
 * result on record (of the game, or of the level being played), read when the match starts and again once it is
 * saved. The use cases come in through their port, so an aspect (logging) can wrap them.
 */
export class GameViewModel<
  TMove extends IMove,
  TState,
  TStats,
  TLevel extends LevelDefinition = LevelDefinition,
> implements IVariantModule {
  private match?: IMatch<TMove, TState, TStats>;
  private level?: TLevel;
  private currentOutcome = MatchOutcome.Playing;
  private finalStats?: TStats;
  /** Whether a move was played since the last `start()`. */
  private moved = false;
  /** The result on record this match has to beat, as it was when the match started or last ended. */
  private best?: TStats;
  /** The film of the last turn played; none once the board changes any other way (a new match, an undo). */
  private film?: readonly Frame[];

  constructor(
    private readonly startGame: IUseCase<StartGameInput<TLevel>, IMatch<TMove, TState, TStats>>,
    private readonly applyMove: IUseCase<
      ApplyMoveInput<TMove, TState, TStats>,
      Turn<TState> | undefined
    >,
    private readonly undoMove: IUseCase<UndoMoveInput, void>,
    private readonly redoMove: IUseCase<RedoMoveInput, void>,
    private readonly saveProgress: IUseCase<SaveProgressInput<TMove, TState, TStats>, TStats>,
    private readonly getBestResult: IUseCase<
      GetBestResultInput<TMove, TState, TStats>,
      TStats | undefined
    >,
    private readonly presenter: IStatePresenter<TState, TStats, TLevel>,
    private readonly mapper: IGestureMapper<TMove, TState>,
  ) {}

  /**
   * Typed with the variant's level: IVariantModule's `start(level?: LevelDefinition)` accepts it as a method
   * (parameter bivariance), and the registry closes TLevel with the variant's own level type.
   */
  async start(level?: TLevel): Promise<void> {
    this.match = await this.startGame.execute({ level });
    this.level = level;
    this.currentOutcome = MatchOutcome.Playing;
    this.finalStats = undefined;
    this.moved = false;
    this.film = undefined;
    this.best = await this.bestOnRecord(this.match);
  }

  async play(gesture: Gesture): Promise<void> {
    if (!this.match) return;
    const move = this.mapper.toMove(gesture, this.match.state);
    if (!move) return;
    const before = this.match.state;
    const turn = await this.applyMove.execute({ match: this.match, move });
    if (!turn || this.currentOutcome !== MatchOutcome.Playing) return;
    this.moved = true;
    this.film = this.presenter.frames(before, turn.events);
    this.currentOutcome = this.outcomeAfter(turn.events);
    if (this.currentOutcome !== MatchOutcome.Playing) {
      this.finalStats = await this.save(this.match);
      // The match that has just been saved may be the new record.
      this.best = await this.bestOnRecord(this.match);
    }
  }

  async undo(): Promise<void> {
    if (!this.match) return;
    await this.undoMove.execute({ match: this.match });
    this.film = undefined;
  }

  async redo(): Promise<void> {
    if (!this.match) return;
    await this.redoMove.execute({ match: this.match });
    this.film = undefined;
  }

  canUndo(): boolean {
    return this.match?.canUndo() ?? false;
  }

  canRedo(): boolean {
    return this.match?.canRedo() ?? false;
  }

  view(): GameView | undefined {
    if (!this.match) return undefined;
    const view = this.presenter.present(this.match.state, this.match.stats, this.level);
    const best =
      this.best === undefined ? NO_BEST : String(this.presenter.summarize(this.best).score);
    return {
      ...view,
      score: [...view.score, { label: 'match.best', value: best }],
      frames: this.film,
    };
  }

  outcome(): MatchOutcome {
    return this.currentOutcome;
  }

  summary(): MatchSummary | undefined {
    return this.finalStats === undefined ? undefined : this.presenter.summarize(this.finalStats);
  }

  async saveUnfinished(): Promise<void> {
    if (!this.match || this.level !== undefined || !this.moved) return;
    if (this.currentOutcome !== MatchOutcome.Playing) return;
    await this.save(this.match);
  }

  /** The saved stats, or `undefined` if saving failed. */
  private async save(match: IMatch<TMove, TState, TStats>): Promise<TStats | undefined> {
    try {
      return await this.saveProgress.execute({ match });
    } catch {
      // The match is over (or left) all the same; the end-of-match panel shows no summary.
      return undefined;
    }
  }

  /** The result to beat, or `undefined` when there is none or it cannot be read (no storage). */
  private async bestOnRecord(match: IMatch<TMove, TState, TStats>): Promise<TStats | undefined> {
    try {
      return await this.getBestResult.execute({ match });
    } catch {
      return undefined;
    }
  }

  private outcomeAfter(events: readonly GameEvent[]): MatchOutcome {
    const seen = { won: false, lost: false };
    const watch: IGameEventVisitor = {
      gameWon: () => void (seen.won = true),
      gameLost: () => void (seen.lost = true),
    };
    events.forEach((e) => e.accept(watch));
    if (seen.won) return MatchOutcome.Won;
    if (seen.lost) return MatchOutcome.Lost;
    return MatchOutcome.Playing;
  }
}
