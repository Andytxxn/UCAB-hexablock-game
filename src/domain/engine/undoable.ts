/** Undo and redo of a match, for the variants that have them, the undo use case and the undo button. */
export interface IUndoable {
  undo(): void;
  redo(): void;
  canUndo(): boolean;
  canRedo(): boolean;
}
