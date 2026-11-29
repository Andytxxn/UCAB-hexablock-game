import { ElapsedTime } from '../shared/elapsed-time';
import { FinalScore } from '../shared/final-score';
import { GameStatus } from '../shared/game-status';
import { Score } from '../shared/score';
import { UndoLimit } from '../shared/undo-limit';
import { CommandHistory } from './command-history';
import { GameLost, GameWon } from './game-event';
import { GameEventBus } from './game-event-bus';
import { IGameRules } from './game-rules';
import { GameState } from './game-state';
import { ILifecycleState, lifecycleFor } from './lifecycle';
import { IMove } from './move';
import { CommandTarget, MoveCommand } from './move-command';
import { IScoringPolicy } from './scoring-policy';
import { Snapshot } from './snapshot';
import { AcceptedTurn, TurnResult } from './turn-result';
import { IUndoable } from './undoable';

/**
 * Root of the match aggregate: the current state, the score, the lifecycle and the undo history. They
 * only change through this class, and each has one way in: `submitMove` plays a move, `undo` and `redo`
 * walk the history, `pause` and `resume` move the lifecycle. It knows no variant: what a move does comes
 * from the rules (Strategy) and how it scores from the scoring policy (Strategy).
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
  private readonly history: CommandHistory<TMove, TState>;
  /** Handed to the move commands only, so snapshots are never restored from outside. */
  private readonly target: CommandTarget<TMove, TState> = {
    play: (move) => this.play(move),
    snapshot: () => new Snapshot(this.current, this.points),
    restore: (snapshot) => this.restore(snapshot),
  };

  constructor(
    initial: TState,
    private readonly rules: IGameRules<TCell, TMove, TState>,
    private readonly scoring: IScoringPolicy<TState>,
    private readonly bus: GameEventBus,
    undoLimit: UndoLimit,
  ) {
    this.current = initial;
    this.lifecycle = lifecycleFor(rules.status(initial));
    this.history = new CommandHistory(undoLimit);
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

  /** The only way to play a move. Accepted moves are recorded for undo when the variant allows it. */
  submitMove(move: TMove): TurnResult<TState> {
    return this.history.run(new MoveCommand(move, this.target));
  }

  /** Only blocks moves: the clock lives outside the domain. */
  pause(): void {
    this.lifecycle = this.lifecycle.pause();
  }

  resume(): void {
    this.lifecycle = this.lifecycle.resume();
  }

  undo(): void {
    this.history.undo();
  }

  redo(): void {
    this.history.redo();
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

  private play(move: TMove): TurnResult<TState> {
    const result = this.lifecycle.submit(() => this.rules.playTurn(this.current, move));
    if (result instanceof AcceptedTurn) {
      this.accept(result);
    }
    return result;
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
