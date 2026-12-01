import { GameEventBus } from './game-event-bus';
import { IGameRules } from './game-rules';
import { GameState } from './game-state';
import { IPlayable } from './playable';
import { IMove } from './move';
import { IScoringPolicy } from './scoring-policy';
import { IRestorable, Snapshot } from './snapshot';
import { acceptedTurn, rejectedTurn, RejectionReason, TurnResult } from './turn-result';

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

  submitMove(move: TMove): TurnResult {
    if (!this.rules.canContinue(this.current)) return rejectedTurn(RejectionReason.NotPlaying);
    if (!this.rules.isValid(this.current, move)) return rejectedTurn(RejectionReason.InvalidMove);
    const { newState, events } = this.rules.playTurn(this.current, move);
    this.currentStats = this.scoring.update(this.currentStats, this.current, newState, events);
    this.current = newState;
    events.forEach((event) => this.bus.publish(event));
    return acceptedTurn;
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
