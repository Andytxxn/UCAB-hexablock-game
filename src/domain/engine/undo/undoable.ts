/**
 * Undo and redo of a match. Every match has them; the variant's undo limit says how far back it goes (none
 * in Hexa Lines and Hexa Sort, one move in Hexa Merge, unlimited in Hexa Fit). Kept apart from IPlayable
 * for the clients that only undo, such as the undo use case.
 */
export interface IUndoable {
  undo(): void;
  redo(): void;
  canUndo(): boolean;
  canRedo(): boolean;
}
