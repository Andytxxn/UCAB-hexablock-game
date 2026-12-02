import { Draw, DrawCursor, IPieceSource } from './piece-source';

/** The pieces a level lists, in order; the seed plays no part (Hexa Fit, Hexa Sort levels). */
export class FixedPieceSource<TPiece> implements IPieceSource<TPiece> {
  constructor(private readonly pieces: readonly TPiece[]) {}

  draw(at: DrawCursor): Draw<TPiece> | undefined {
    if (at.draw >= this.pieces.length) {
      return undefined;
    }
    return { piece: this.pieces[at.draw], next: { seed: at.seed, draw: at.draw + 1 } };
  }
}
