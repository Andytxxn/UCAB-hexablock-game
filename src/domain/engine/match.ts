import { IMove } from './move';
import { IPlayable } from './playable';
import { IUndoable } from './undo/undoable';

/**
 * A match as the application plays it, the same in every variant: it plays and it undoes. How far it can
 * undo is the variant's undo limit, so in a variant without undo `canUndo()` and `canRedo()` are always false.
 *
 * ISP trade-off: every match carries the undo methods, even where the limit is 0, so the application never
 * asks whether a game can undo and the engine stays one generic engine with no variant checks.
 */
export interface IMatch<TMove extends IMove, TState, TStats>
  extends IPlayable<TMove, TState, TStats>, IUndoable {}
