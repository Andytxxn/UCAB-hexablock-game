import { IMove } from './move';
import { TurnResult } from './turn-result';
import { IUndoable } from './undoable';

/** Playing a match: what the engine does for every variant, with no undo. */
export interface IPlayable<TMove extends IMove, TState, TStats> {
  readonly state: TState;
  /** The stats so far, as the variant's scoring policy keeps them. */
  readonly stats: TStats;
  submitMove(move: TMove): TurnResult;
  finalStats(): TStats;
}

/**
 * A match as the application plays it, the same in every variant: it plays and it undoes. How far it can
 * undo is the variant's undo limit, so in a variant without undo `canUndo()` and `canRedo()` are always false.
 */
export interface IMatch<TMove extends IMove, TState, TStats>
  extends IPlayable<TMove, TState, TStats>, IUndoable {}
