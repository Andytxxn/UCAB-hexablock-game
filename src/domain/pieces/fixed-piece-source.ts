import { Draw, DrawCursor, IPieceSource } from './piece-source';

/**
 * The pieces a level lists, in order (Hexa Fit, Hexa Sort levels). It reads only the draw count and keeps
 * whatever else the cursor carries, so it works with a plain or a seeded cursor.
 */
export class FixedPieceSource<
  TPiece,
  TCursor extends DrawCursor = DrawCursor,
> implements IPieceSource<TPiece, TCursor> {
  constructor(private readonly pieces: readonly TPiece[]) {}

  draw(at: TCursor): Draw<TPiece, TCursor> | undefined {
    if (at.draw >= this.pieces.length) {
      return undefined;
    }
    return { piece: this.pieces[at.draw], next: { ...at, draw: at.draw + 1 } };
  }
}
