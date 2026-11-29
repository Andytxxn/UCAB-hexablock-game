import { InvalidValueError } from '../shared/invalid-value-error';

/** Axial coordinate (q, r) of a hexagonal cell. */
export class HexCoord {
  private constructor(
    readonly q: number,
    readonly r: number,
  ) {}

  static of(q: number, r: number): HexCoord {
    if (!Number.isInteger(q) || !Number.isInteger(r)) {
      throw new InvalidValueError(`Hex coordinates must be integers, got (${q}, ${r})`);
    }
    return new HexCoord(q, r);
  }

  /** Map key for HexBoard's private storage: maps compare objects by reference. */
  get key(): string {
    return `${this.q},${this.r}`;
  }

  equals(other: HexCoord): boolean {
    return this.q === other.q && this.r === other.r;
  }
}
