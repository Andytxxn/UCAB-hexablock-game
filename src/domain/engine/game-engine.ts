import { FinalScore } from '../shared/final-score';
import { GameStatus } from '../shared/game-status';
import { GameLost, GameWon } from './game-event';
import { GameEventBus } from './game-event-bus';
import { IGameRules } from './game-rules';
import { GameState } from './game-state';
import { ILifecycleState, lifecycleFor } from './lifecycle';
import { IMove } from './move';
import { IScoringPolicy } from './scoring-policy';
import { IMatch } from './match';
import { IRestorable, Snapshot } from './snapshot';
import { AcceptedTurn, TurnResult } from './turn-result';

/**
 * The generic match: the current state, the score and the lifecycle change only through it. It knows no
 * variant: what a move does comes from the rules (Strategy) and how it scores from the scoring policy
 * (Strategy).
 *
 * It is also the Memento originator (IRestorable): UndoableMatch, the decorator of the variants with
 * undo, takes and restores its snapshots. The engine itself keeps no history.
 */
export class GameEngine<TCell, TMove extends IMove, TState extends GameState<TCell>>
  implements IMatch<TMove, TState>, IRestorable<TState>
{
  private current: TState;
  private points = 0;
  /** The only record of where the match is: the status is derived from it. */
  private lifecycle: ILifecycleState;

  constructor(
    initial: TState,
    private readonly rules: IGameRules<TCell, TMove, TState>,
    private readonly scoring: IScoringPolicy<TState>,
    private readonly bus: GameEventBus,
  ) {
    this.current = initial;
    this.lifecycle = lifecycleFor(rules.status(initial));
  }

  get state(): TState {
    return this.current;
  }

  get score(): number {
    return this.points;
  }

  get status(): GameStatus {
    return this.lifecycle.status;
  }

  submitMove(move: TMove): TurnResult<TState> {
    const result = this.lifecycle.submit(() => this.rules.playTurn(this.current, move));
    result.ifAccepted((turn) => this.accept(turn));
    return result;
  }

  pause(): void {
    this.lifecycle = this.lifecycle.pause();
  }

  resume(): void {
    this.lifecycle = this.lifecycle.resume();
  }

  finalScore(elapsedMs: number): FinalScore {
    return this.scoring.finalScore(this.current, this.points, elapsedMs);
  }

  /** The state and the score: the score is not part of the state. */
  snapshot(): Snapshot<TState> {
    return { state: this.current, score: this.points };
  }

  canRestore(): boolean {
    return this.lifecycle.canRestore();
  }

  /** Goes back to a snapshot, only while the match is being played, and follows the rules' status. */
  restore(snapshot: Snapshot<TState>): void {
    if (!this.canRestore()) return;
    this.current = snapshot.state;
    this.points = snapshot.score;
    this.lifecycle = lifecycleFor(this.rules.status(snapshot.state));
  }

  private accept(turn: AcceptedTurn<TState>): void {
    this.points += this.scoring.points(this.current, turn.newState, turn.events);
    this.current = turn.newState;
    this.lifecycle = lifecycleFor(turn.status);
    turn.events.forEach((event) => this.bus.publish(event));
    if (turn.status === GameStatus.Won) {
      this.bus.publish(new GameWon());
    } else if (turn.status === GameStatus.Lost) {
      this.bus.publish(new GameLost());
    }
  }
}
