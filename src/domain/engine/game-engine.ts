import { ElapsedTime } from '../shared/elapsed-time';
import { FinalScore } from '../shared/final-score';
import { GameStatus } from '../shared/game-status';
import { Score } from '../shared/score';
import { UndoLimit } from '../shared/undo-limit';
import { GameLost, GameWon } from './game-event';
import { GameEventBus } from './game-event-bus';
import { IGameRules } from './game-rules';
import { GameState } from './game-state';
import { ILifecycleState, lifecycleFor } from './lifecycle';
import { IMove } from './move';
import { IScoringPolicy } from './scoring-policy';
import { Snapshot } from './snapshot';
import { SnapshotHistory } from './snapshot-history';
import { AcceptedTurn, TurnResult } from './turn-result';
import { IUndoable } from './undoable';

/**
 * Root of the match aggregate: the current state, the score, the lifecycle and the undo history change
 * only through this class: `submitMove` plays a move, `undo` and `redo` walk the history, `pause` and
 * `resume` move the lifecycle. It knows no variant: what a move does comes from the rules (Strategy) and
 * how it scores from the scoring policy (Strategy).
 *
 * Undo is a Memento: the engine is the originator that takes and restores snapshots of itself, and
 * SnapshotHistory is the caretaker that keeps them without looking inside.
 *
 * Every engine implements IUndoable, also in the variants without undo (Lines, Sort): there `canUndo()`
 * is always false and `undo()` does nothing. That ISP cost is documented in the README.
 */
export class GameEngine<
  TCell,
  TMove extends IMove,
  TState extends GameState<TCell>,
> implements IUndoable {
  private current: TState;
  private points = Score.of(0);
  /** The only record of where the match is: the status is derived from it. */
  private lifecycle: ILifecycleState;
  private readonly history: SnapshotHistory<TState>;

  constructor(
    initial: TState,
    private readonly rules: IGameRules<TCell, TMove, TState>,
    private readonly scoring: IScoringPolicy<TState>,
    private readonly bus: GameEventBus,
    undoLimit: UndoLimit,
  ) {
    this.current = initial;
    this.lifecycle = lifecycleFor(rules.status(initial));
    this.history = new SnapshotHistory(undoLimit);
  }

  get state(): TState {
    return this.current;
  }

  get score(): Score {
    return this.points;
  }

  get status(): GameStatus {
    return this.lifecycle.status;
  }

  /** Plays a move. Accepted moves are recorded for undo when the variant allows it. */
  submitMove(move: TMove): TurnResult<TState> {
    const before = this.snapshot();
    const result = this.lifecycle.submit(() => this.rules.playTurn(this.current, move));
    if (result instanceof AcceptedTurn) {
      this.accept(result);
      this.history.record(before, this.snapshot());
    }
    return result;
  }

  /** Only blocks moves: the clock lives outside the domain. */
  pause(): void {
    this.lifecycle = this.lifecycle.pause();
  }

  resume(): void {
    this.lifecycle = this.lifecycle.resume();
  }

  undo(): void {
    const snapshot = this.history.undo();
    if (snapshot) this.restore(snapshot);
  }

  redo(): void {
    const snapshot = this.history.redo();
    if (snapshot) this.restore(snapshot);
  }

  canUndo(): boolean {
    return this.history.canUndo();
  }

  canRedo(): boolean {
    return this.history.canRedo();
  }

  finalScore(elapsed: ElapsedTime): FinalScore {
    return this.scoring.finalScore(this.current, this.points, elapsed);
  }

  /** The state and the score: the score is not part of the state. */
  private snapshot(): Snapshot<TState> {
    return new Snapshot(this.current, this.points);
  }

  /** Recomputes the lifecycle from the restored state, so undoing a winning move resumes the match. */
  private restore(snapshot: Snapshot<TState>): void {
    this.current = snapshot.state;
    this.points = snapshot.score;
    this.lifecycle = lifecycleFor(this.rules.status(snapshot.state));
  }

  private accept(turn: AcceptedTurn<TState>): void {
    this.points = this.points.add(this.scoring.points(this.current, turn.newState, turn.events));
    this.current = turn.newState;
    this.lifecycle = lifecycleFor(turn.status);
    turn.events.forEach((event) => this.bus.publish(event));
    if (turn.status === GameStatus.won) {
      this.bus.publish(new GameWon());
    } else if (turn.status === GameStatus.lost) {
      this.bus.publish(new GameLost());
    }
  }
}
