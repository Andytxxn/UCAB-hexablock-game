import { IBoardShape } from './board-shape';
import { HexCoord } from './hex-coord';

/** A regular hexagon centred on (0, 0): every cell at most `radius` steps away. Radius 4 has 61 cells. */
export class HexagonShape implements IBoardShape {
  private readonly coords: readonly HexCoord[];

  constructor(private readonly radius: number) {
    const coords: HexCoord[] = [];
    for (let q = -radius; q <= radius; q++) {
      for (let r = Math.max(-radius, -q - radius); r <= Math.min(radius, -q + radius); r++) {
        coords.push(HexCoord.of(q, r));
      }
    }
    this.coords = coords;
  }

  contains(c: HexCoord): boolean {
    return c.distanceTo(HexCoord.of(0, 0)) <= this.radius;
  }

  allCoords(): readonly HexCoord[] {
    return this.coords;
  }
}
