import { IBoardShape } from './board-shape';
import { HexCoord } from './hex-coord';
import { HexDirection } from './hex-direction';

export class CoordOutsideBoardError extends Error {
  constructor(c: HexCoord) {
    super(`Cell (${c.q}, ${c.r}) is not part of the board`);
    this.name = 'CoordOutsideBoardError';
  }
}

/**
 * Hexagonal board: the content of each cell of a shape. Written once, reused by every variant with its
 * own TCell. Rules only change a copy (Prototype), never a board they received.
 */
export class HexBoard<TCell> {
  private constructor(
    private readonly shape: IBoardShape,
    private readonly cells: Map<string, TCell>,
  ) {}

  static empty<TCell>(shape: IBoardShape): HexBoard<TCell> {
    return new HexBoard(shape, new Map());
  }

  get(c: HexCoord): TCell | undefined {
    return this.cells.get(c.key);
  }

  set(c: HexCoord, content: TCell | undefined): void {
    if (!this.shape.contains(c)) {
      throw new CoordOutsideBoardError(c);
    }
    if (content === undefined) {
      this.cells.delete(c.key);
    } else {
      this.cells.set(c.key, content);
    }
  }

  /** Whether the cell is part of the board's shape: `isEmpty` is also true outside it. */
  contains(c: HexCoord): boolean {
    return this.shape.contains(c);
  }

  isEmpty(c: HexCoord): boolean {
    return !this.cells.has(c.key);
  }

  coords(): Iterable<HexCoord> {
    return this.shape.allCoords();
  }

  /** The adjacent cells that belong to the board. */
  neighbors(c: HexCoord): HexCoord[] {
    return c.neighbors().filter((n) => this.shape.contains(n));
  }

  /**
   * Iterator over the board by lines: every run of adjacent cells along `direction`, each one ordered in
   * that direction. A gap in the shape ends a run. The 3 axes are `HexDirection.AXES`.
   */
  linesAlong(direction: HexDirection): HexCoord[][] {
    const { dq, dr } = direction;
    // Cells on one straight line share q·dr − r·dq; q·dq + r·dr grows by a fixed step along it.
    const byLine = new Map<number, HexCoord[]>();
    for (const c of this.shape.allCoords()) {
      const line = c.q * dr - c.r * dq;
      if (!byLine.has(line)) byLine.set(line, []);
      byLine.get(line)!.push(c);
    }
    const runs: HexCoord[][] = [];
    for (const cells of byLine.values()) {
      cells.sort((a, b) => a.q * dq + a.r * dr - (b.q * dq + b.r * dr));
      let run: HexCoord[] = [];
      for (const c of cells) {
        if (run.length > 0 && !c.equals(run[run.length - 1].neighbor(direction))) {
          runs.push(run);
          run = [];
        }
        run.push(c);
      }
      runs.push(run);
    }
    return runs;
  }

  copy(): HexBoard<TCell> {
    return new HexBoard(this.shape, new Map(this.cells));
  }
}
