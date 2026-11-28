import { ElapsedTime } from '../shared/elapsed-time';
import { FinalScore } from '../shared/final-score';
import { GameStatus } from '../shared/game-status';
import { Score } from '../shared/score';
import { GameLost, GameWon } from './game-event';
import { GameEventBus } from './game-event-bus';
import { IGameRules } from './game-rules';
import { GameState } from './game-state';
import { ILifecycleState, lifecycleFor } from './lifecycle';
import { IMove } from './move';
import { IScoringPolicy } from './scoring-policy';
import { Snapshot } from './snapshot';
import { AcceptedTurn, TurnResult } from './turn-result';

/**
 * Root of the match aggregate: the current state, the score and the lifecycle, which only change together
 * through `submitMove` and `restore`. It knows no variant: what a move does comes from the rules
 * (Strategy) and how it scores from the scoring policy (Strategy).
 */
export class GameEngine<TCell, TMove extends IMove, TState extends GameState<TCell>> {
  private current: TState;
  private points: Score = Score.zero;
  private currentStatus: GameStatus;
  private lifecycle: ILifecycleState;

  constructor(
    initial: TState,
    private readonly rules: IGameRules<TCell, TMove, TState>,
    private readonly scoring: IScoringPolicy<TState>,
    private readonly bus: GameEventBus,
  ) {
    this.current = initial;
    this.currentStatus = rules.status(initial);
    this.lifecycle = lifecycleFor(this.currentStatus);
  }

  get state(): TState {
    return this.current;
  }

  get score(): Score {
    return this.points;
  }

  get status(): GameStatus {
    return this.currentStatus;
  }

  submitMove(move: TMove): TurnResult<TState> {
    const result = this.lifecycle.submit(() => this.rules.playTurn(this.current, move));
    if (result instanceof AcceptedTurn) {
      this.accept(result);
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

  snapshot(): Snapshot<TState> {
    return new Snapshot(this.current, this.points);
  }

  /** Recomputes the lifecycle from the restored state, so undoing a winning move resumes the match. */
  restore(snapshot: Snapshot<TState>): void {
    this.current = snapshot.state;
    this.points = snapshot.score;
    this.currentStatus = this.rules.status(snapshot.state);
    this.lifecycle = lifecycleFor(this.currentStatus);
  }

  finalScore(elapsed: ElapsedTime): FinalScore {
    return this.scoring.finalScore(this.current, this.points, elapsed);
  }

  private accept(turn: AcceptedTurn<TState>): void {
    this.points = this.points.add(this.scoring.points(this.current, turn.newState, turn.events));
    this.current = turn.newState;
    this.currentStatus = turn.status;
    this.lifecycle = lifecycleFor(turn.status);
    turn.events.forEach((event) => this.bus.publish(event));
    if (turn.status === GameStatus.won) {
      this.bus.publish(new GameWon());
    } else if (turn.status === GameStatus.lost) {
      this.bus.publish(new GameLost());
    }
  }
}
