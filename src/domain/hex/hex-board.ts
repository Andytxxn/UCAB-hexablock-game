import { IBoardShape } from './board-shape';
import { HexCoord } from './hex-coord';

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

  isEmpty(c: HexCoord): boolean {
    return !this.cells.has(c.key);
  }

  coords(): Iterable<HexCoord> {
    return this.shape.allCoords();
  }

  copy(): HexBoard<TCell> {
    return new HexBoard(this.shape, new Map(this.cells));
  }
}
