import { IMergeable } from './mergeable';

/** One cell of a slide: the index of the line it left and the one it reached. */
export interface LineMove {
  readonly from: number;
  readonly to: number;
}

export interface SlideResult<T> {
  /** The line after the slide, same length, empty cells as `undefined`. */
  readonly cells: (T | undefined)[];
  /** The cells each merge produced, nearest the edge first (what Hexa Merge scores, MRG-07). */
  readonly merged: T[];
  /** Every cell that changed index, a merged one included; two cells that merge reach the same index. */
  readonly moves: LineMove[];
  /** Whether any cell moved or merged: a slide that changes nothing is not a move (MRG-06). */
  readonly changed: boolean;
}

/**
 * Slides one line towards its index 0 and merges colliding cells (MRG-02, MRG-03). A cell made by a merge
 * does not merge again in the same slide, and the pair nearest the edge merges first: 2 2 2 → 4 2.
 * Bounded by `IMergeable<T>` (ENG-07): it only asks two cells whether they merge and what they become.
 */
export class LineSlider<T extends IMergeable<T>> {
  slide(line: readonly (T | undefined)[]): SlideResult<T> {
    const result: T[] = [];
    const merged: T[] = [];
    const moves: LineMove[] = [];
    let lastWasMerged = false;
    for (const [from, cell] of line.entries()) {
      if (cell === undefined) continue;
      const last = result[result.length - 1];
      if (last !== undefined && !lastWasMerged && last.canMergeWith(cell)) {
        result[result.length - 1] = last.mergeWith(cell);
        merged.push(result[result.length - 1]);
        lastWasMerged = true;
      } else {
        result.push(cell);
        lastWasMerged = false;
      }
      // Merged or not, the cell is now the last of the result.
      const to = result.length - 1;
      if (to !== from) moves.push({ from, to });
    }
    const cells = line.map((_, i) => result[i]);
    return { cells, merged, moves, changed: cells.some((c, i) => c !== line[i]) };
  }
}
