import { FinalScore } from '../shared/final-score';
import { GameStatus } from '../shared/game-status';
import { Score } from '../shared/score';
import { IMove } from './move';
import { TurnResult } from './turn-result';

/**
 * A match as the application plays it, in every variant: `submitMove` plays a move, `pause` and `resume`
 * move the lifecycle. Undo, in the variants that have it, is a separate interface (IUndoable).
 */
export interface IMatch<TMove extends IMove, TState> {
  readonly state: TState;
  readonly score: Score;
  readonly status: GameStatus;
  submitMove(move: TMove): TurnResult<TState>;
  /** Only blocks moves: the clock lives outside the domain. */
  pause(): void;
  resume(): void;
  finalScore(elapsedMs: number): FinalScore;
}
