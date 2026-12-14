import { IBoardShape } from './board-shape';
import { HexCoord } from './hex-coord';

/** An arbitrary set of cells, such as the figure of a Hexa Fit level. */
export class FigureShape implements IBoardShape {
  private readonly cells: ReadonlyMap<string, HexCoord>;

  constructor(cells: Iterable<HexCoord>) {
    this.cells = new Map([...cells].map((c) => [c.key, c]));
  }

  contains(c: HexCoord): boolean {
    return this.cells.has(c.key);
  }

  allCoords(): readonly HexCoord[] {
    return [...this.cells.values()];
  }
}
