import { HexCoord } from './hex-coord';

const byRowThenColumn = (a: HexCoord, b: HexCoord): number => a.r - b.r || a.q - b.q;

/**
 * A polyhex: the shape of a piece, as cells relative to its anchor. Immutable, and kept in a canonical
 * form (cells sorted, the first one at the origin), so two pieces are equal when their shapes are equal,
 * wherever they were drawn. What a piece carries besides its shape (a colour, an id) is the variant's.
 */
export class Piece {
  private constructor(readonly cells: readonly HexCoord[]) {}

  static of(cells: readonly HexCoord[]): Piece {
    if (cells.length === 0) {
      throw new RangeError('A piece needs at least one cell');
    }
    if (new Set(cells.map((c) => c.key)).size !== cells.length) {
      throw new RangeError('A piece cannot repeat a cell');
    }
    const sorted = [...cells].sort(byRowThenColumn);
    const anchor = sorted[0];
    return new Piece(sorted.map((c) => HexCoord.of(c.q - anchor.q, c.r - anchor.r)));
  }

  /** The same shape turned `steps` × 60° counterclockwise (FIT-03). */
  rotate60(steps = 1): Piece {
    return Piece.of(this.cells.map((c) => c.rotate60(steps)));
  }

  /**
   * Every distinct way the shape can face, starting with this one: a symmetric shape has fewer than 6
   * (a bar 3, a triangle 2). For a variant where the player cannot rotate, each one is its own piece.
   */
  orientations(): Piece[] {
    const all: Piece[] = [];
    for (let steps = 0; steps < 6; steps++) {
      const turned = this.rotate60(steps);
      if (!all.some((p) => p.equals(turned))) all.push(turned);
    }
    return all;
  }

  /** The board cells the piece covers with its anchor on `origin`. */
  placedAt(origin: HexCoord): HexCoord[] {
    return this.cells.map((c) => HexCoord.of(origin.q + c.q, origin.r + c.r));
  }

  equals(other: Piece): boolean {
    return (
      this.cells.length === other.cells.length &&
      this.cells.every((c, i) => c.equals(other.cells[i]))
    );
  }
}
