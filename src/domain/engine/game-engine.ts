import { GameEventBus } from './game-event-bus';
import { IGameRules, Turn } from './game-rules';
import { GameState } from './game-state';
import { IPlayable } from './playable';
import { IMove } from './move';
import { IScoringPolicy } from './scoring-policy';
import { IRestorable, Snapshot } from './snapshot';

/**
 * The generic match: the current state and the stats change only through it. It knows no variant and no
 * scoring: whether a move is valid, what it does and when the match ends come from the rules (Strategy);
 * what the match measures (score, stars, moves, time) comes from the scoring policy (Strategy), which gets
 * the state before and after each accepted turn and its events.
 *
 * It is also the Memento originator (IRestorable): UndoableMatch, the decorator of the variants with
 * undo, takes and restores its snapshots. The engine itself keeps no history.
 */
export class GameEngine<TCell, TMove extends IMove, TState extends GameState<TCell>, TStats>
  implements IPlayable<TMove, TState, TStats>, IRestorable<TState, TStats>
{
  private current: TState;
  private currentStats: TStats;

  constructor(
    initial: TState,
    private readonly rules: IGameRules<TCell, TMove, TState>,
    private readonly scoring: IScoringPolicy<TState, TStats>,
    private readonly bus: GameEventBus,
  ) {
    this.current = initial;
    this.currentStats = scoring.initialStats();
  }

  get state(): TState {
    return this.current;
  }

  get stats(): TStats {
    return this.currentStats;
  }

  submitMove(move: TMove): Turn<TState> | undefined {
    if (!this.rules.canContinue(this.current)) return undefined;
    const turn = this.rules.playTurn(this.current, move);
    if (!turn) return undefined;
    this.currentStats = this.scoring.update(
      this.currentStats,
      this.current,
      turn.newState,
      turn.events,
    );
    this.current = turn.newState;
    turn.events.forEach((event) => this.bus.publish(event));
    return turn;
  }

  finalStats(): TStats {
    return this.scoring.final(this.currentStats);
  }

  snapshot(): Snapshot<TState, TStats> {
    return { state: this.current, stats: this.currentStats };
  }

  canRestore(): boolean {
    return this.rules.canContinue(this.current);
  }

  /** Goes back to a snapshot, only while the match can continue. */
  restore(snapshot: Snapshot<TState, TStats>): void {
    if (!this.canRestore()) return;
    this.current = snapshot.state;
    this.currentStats = snapshot.stats;
  }
}
