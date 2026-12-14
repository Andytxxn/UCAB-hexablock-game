import { IMove } from './move';
import { Turn } from './game-rules';

/** Playing a match: what the engine does for every variant, with no undo. */
export interface IPlayable<TMove extends IMove, TState, TStats> {
  readonly state: TState;
  /** The stats so far, as the variant's scoring policy keeps them. */
  readonly stats: TStats;
  /** The turn played, or `undefined` when the move was rejected (invalid, or the match is over). */
  submitMove(move: TMove): Turn<TState> | undefined;
  finalStats(): TStats;
}
