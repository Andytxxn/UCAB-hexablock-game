import { HexDirection } from './hex-direction';

/**
 * Axial coordinate (q, r) of a hexagonal cell.
 * Source: Red Blob Games, "Hexagonal Grids" (https://www.redblobgames.com/grids/hexagons/).
 */
export class HexCoord {
  private constructor(
    readonly q: number,
    readonly r: number,
  ) {}

  static of(q: number, r: number): HexCoord {
    if (!Number.isInteger(q) || !Number.isInteger(r)) {
      throw new RangeError(`Hex coordinates must be integers, got (${q}, ${r})`);
    }
    // `+ 0` turns -0 into 0, so a coordinate computed by negation equals the literal one.
    return new HexCoord(q + 0, r + 0);
  }

  /** Map key for HexBoard's private storage: maps compare objects by reference. */
  get key(): string {
    return `${this.q},${this.r}`;
  }

  equals(other: HexCoord): boolean {
    return this.q === other.q && this.r === other.r;
  }

  neighbor(direction: HexDirection): HexCoord {
    return HexCoord.of(this.q + direction.dq, this.r + direction.dr);
  }

  /** The 6 adjacent cells, in the order of HexDirection.ALL, whether or not a board contains them. */
  neighbors(): HexCoord[] {
    return HexDirection.ALL.map((d) => this.neighbor(d));
  }

  /** Steps between two cells: half the Manhattan distance in cube coordinates (s = -q - r). */
  distanceTo(other: HexCoord): number {
    const dq = this.q - other.q;
    const dr = this.r - other.r;
    return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2;
  }

  /**
   * This cell rotated around the origin by `steps` × 60°, counterclockwise (the order of HexDirection.ALL);
   * negative steps turn clockwise. One step maps (q, r) to (q + r, -q).
   */
  rotate60(steps = 1): HexCoord {
    const turns = ((steps % 6) + 6) % 6;
    let c: HexCoord = this;
    for (let i = 0; i < turns; i++) {
      c = HexCoord.of(c.q + c.r, -c.q);
    }
    return c;
  }
}
