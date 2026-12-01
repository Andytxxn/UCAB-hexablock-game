import { IMove } from './move';
import { TurnResult } from './turn-result';

/**
 * A match as the application plays it, in every variant. Undo, in the variants that have it, is a separate
 * interface (IUndoable).
 */
export interface IMatch<TMove extends IMove, TState, TStats> {
  readonly state: TState;
  /** The stats so far, as the variant's scoring policy keeps them. */
  readonly stats: TStats;
  submitMove(move: TMove): TurnResult;
  finalStats(): TStats;
}
