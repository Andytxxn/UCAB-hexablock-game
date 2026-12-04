import { Draw, IPieceSource, SeededDrawCursor } from './piece-source';
import { IRandom } from './random';

export interface Weighted<TPiece> {
  readonly piece: TPiece;
  /** Relative chance: a piece with weight 9 comes 9 times as often as one with weight 1. */
  readonly weight: number;
}

/**
 * Draws from a weighted catalogue with the seeded generator, one random value per draw (Lines, Merge). It
 * needs the seed, so it takes a `SeededDrawCursor`, and keeps whatever else the cursor carries.
 */
export class RandomPieceSource<
  TPiece,
  TCursor extends SeededDrawCursor = SeededDrawCursor,
> implements IPieceSource<TPiece, TCursor> {
  private readonly total: number;

  constructor(
    private readonly random: IRandom,
    private readonly catalogue: readonly Weighted<TPiece>[],
  ) {
    if (catalogue.length === 0 || catalogue.some((w) => !(w.weight > 0))) {
      throw new RangeError('A random catalogue needs at least one piece, every weight above 0');
    }
    this.total = catalogue.reduce((sum, w) => sum + w.weight, 0);
  }

  draw(at: TCursor): Draw<TPiece, TCursor> {
    const next = { ...at, draw: at.draw + 1 };
    // Walk the weights until the random point falls inside one.
    let point = this.random.at(at.seed, at.draw) * this.total;
    for (const { piece, weight } of this.catalogue) {
      if (point < weight) {
        return { piece, next };
      }
      point -= weight;
    }
    // Floating-point rounding can push the point past the last weight.
    return { piece: this.catalogue[this.catalogue.length - 1].piece, next };
  }
}
