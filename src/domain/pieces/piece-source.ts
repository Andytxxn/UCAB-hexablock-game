/** How many pieces a match has drawn so far. Lives in the variant's state. */
export interface DrawCursor {
  readonly draw: number;
}

/** The cursor of a variant that draws at random: the draw count plus the match's seed. */
export interface SeededDrawCursor extends DrawCursor {
  readonly seed: number;
}

/** One drawn piece and the cursor the following draw starts from, of the same kind as the one given. */
export interface Draw<TPiece, TCursor extends DrawCursor> {
  readonly piece: TPiece;
  readonly next: TCursor;
}

/**
 * Strategy: where a variant's pieces come from (ENG-05): a polyhex for Hexa Lines and Hexa Fit, a stack for
 * Hexa Sort, a 2 or 4 tile for Hexa Merge. `TCursor` is bounded by `DrawCursor` because a source only
 * advances the draw count: a level's list needs nothing else, so a variant without randomness carries no
 * seed, and a random source asks for a `SeededDrawCursor`. Pure: the same cursor always gives the same
 * draw, so undo and a restored state draw the same pieces again. Looking ahead is drawing without keeping
 * `next`.
 */
export interface IPieceSource<TPiece, TCursor extends DrawCursor = DrawCursor> {
  /** The piece at `at`, or `undefined` when a fixed list is exhausted. */
  draw(at: TCursor): Draw<TPiece, TCursor> | undefined;
}
