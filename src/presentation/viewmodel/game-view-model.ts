import { IUseCase } from '@/application/ports/in/use-case';
import { ApplyMoveInput } from '@/application/use-cases/apply-move';
import { RedoMoveInput } from '@/application/use-cases/redo-move';
import { StartGameInput } from '@/application/use-cases/start-game';
import { UndoMoveInput } from '@/application/use-cases/undo-move';
import { GameEvent, GameLost, GameWon } from '@/domain/engine/game-event';
import { Turn } from '@/domain/engine/game-rules';
import { IMatch } from '@/domain/engine/match';
import { IMove } from '@/domain/engine/move';
import { LevelDefinition } from '@/domain/levels/level-definition';

import { GameView } from './game-view';
import { Gesture } from './gesture';
import { IGestureMapper } from './gesture-mapper';
import { MatchOutcome } from './match-outcome';
import { IStatePresenter } from './state-presenter';
import { IVariantModule } from './variant-module';

/**
 * The match screen's view model, written once for every variant. It holds the match StartGameUseCase
 * returns and plays it through the generic use cases. The variant's presenter and gesture mapper are its
 * only variant-specific parts, and its type parameters stay inside: outside it is an IVariantModule.
 *
 * It learns the match is over from the GameWon or GameLost of the played turn, never by asking the variant.
 * The use cases come in through their port, so an aspect (logging) can wrap them.
 */
export class GameViewModel<TMove extends IMove, TState, TStats> implements IVariantModule {
  private match?: IMatch<TMove, TState, TStats>;
  private currentOutcome = MatchOutcome.Playing;

  constructor(
    private readonly startGame: IUseCase<StartGameInput, IMatch<TMove, TState, TStats>>,
    private readonly applyMove: IUseCase<
      ApplyMoveInput<TMove, TState, TStats>,
      Turn<TState> | undefined
    >,
    private readonly undoMove: IUseCase<UndoMoveInput, void>,
    private readonly redoMove: IUseCase<RedoMoveInput, void>,
    private readonly presenter: IStatePresenter<TState, TStats>,
    private readonly mapper: IGestureMapper<TMove>,
  ) {}

  async start(level?: LevelDefinition): Promise<void> {
    this.match = await this.startGame.execute({ level });
    this.currentOutcome = MatchOutcome.Playing;
  }

  async play(gesture: Gesture): Promise<void> {
    const move = this.mapper.toMove(gesture);
    if (!this.match || !move) return;
    const turn = await this.applyMove.execute({ match: this.match, move });
    if (turn) this.currentOutcome = this.outcomeAfter(turn.events);
  }

  async undo(): Promise<void> {
    if (this.match) await this.undoMove.execute({ match: this.match });
  }

  async redo(): Promise<void> {
    if (this.match) await this.redoMove.execute({ match: this.match });
  }

  canUndo(): boolean {
    return this.match?.canUndo() ?? false;
  }

  canRedo(): boolean {
    return this.match?.canRedo() ?? false;
  }

  view(): GameView | undefined {
    return this.match && this.presenter.present(this.match.state, this.match.stats);
  }

  outcome(): MatchOutcome {
    return this.currentOutcome;
  }

  private outcomeAfter(events: readonly GameEvent[]): MatchOutcome {
    if (events.some((e) => e instanceof GameWon)) return MatchOutcome.Won;
    if (events.some((e) => e instanceof GameLost)) return MatchOutcome.Lost;
    return MatchOutcome.Playing;
  }
}
