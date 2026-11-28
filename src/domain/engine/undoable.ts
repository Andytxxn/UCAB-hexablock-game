/** Non-generic view of a match history, for the undo and redo use cases and the undo button. */
export interface IUndoable {
  undo(): void;
  redo(): void;
  canUndo(): boolean;
  canRedo(): boolean;
}
