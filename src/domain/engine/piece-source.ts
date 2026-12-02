/** Where a match's draws stand: its seed and how many draws it has taken. Lives in the variant's state. */
export interface DrawCursor {
  readonly seed: number;
  readonly draw: number;
}

/** One drawn piece and the cursor the following draw starts from. */
export interface Draw<TPiece> {
  readonly piece: TPiece;
  readonly next: DrawCursor;
}

/**
 * Strategy: where a variant's pieces come from (ENG-05): a polyhex for Hexa Lines and Hexa Fit, a stack for
 * Hexa Sort, a 2 or 4 tile for Hexa Merge. Pure: the same cursor always gives the same draw, so undo and a
 * restored state draw the same pieces again. Looking ahead is drawing without keeping `next`.
 */
export interface IPieceSource<TPiece> {
  /** The piece at `at`, or `undefined` when a fixed list is exhausted. */
  draw(at: DrawCursor): Draw<TPiece> | undefined;
}
