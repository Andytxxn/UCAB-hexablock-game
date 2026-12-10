import { HexCoord } from '@/domain/hex/hex-coord';
import { Piece } from '@/domain/hex/piece';
import { FitLevel } from '@/domain/variants/hexa-fit/fit-level';

/**
 * Tells whether a Hexa Fit level can be solved: an exact cover of the figure by its pieces, each in any of its
 * orientations, found by backtracking. It always fills the first empty cell (row, then column), trying every
 * unused piece in every orientation with each of its cells on that one, so every cover is reached once.
 * Fast enough for the hand-made levels (at most 8 pieces).
 */
export class FitSolver {
  solves(level: FitLevel): boolean {
    const figure = level.figure
      .map(([q, r]) => HexCoord.of(q, r))
      .sort((a, b) => a.r - b.r || a.q - b.q);
    const inFigure = new Set(figure.map((c) => c.key));
    const shapes = level.pieces.map(({ cells }) =>
      Piece.of(cells.map(([q, r]) => HexCoord.of(q, r))).orientations(),
    );
    const covered = new Set<string>();
    const used = shapes.map(() => false);

    const search = (): boolean => {
      const target = figure.find((c) => !covered.has(c.key));
      if (!target) return true;
      for (let p = 0; p < shapes.length; p++) {
        if (used[p]) continue;
        for (const shape of shapes[p]) {
          for (const cell of shape.cells) {
            const cells = shape.placedAt(HexCoord.of(target.q - cell.q, target.r - cell.r));
            if (!cells.every((c) => inFigure.has(c.key) && !covered.has(c.key))) continue;
            cells.forEach((c) => covered.add(c.key));
            used[p] = true;
            if (search()) return true;
            cells.forEach((c) => covered.delete(c.key));
            used[p] = false;
          }
        }
      }
      return false;
    };
    return search();
  }
}
