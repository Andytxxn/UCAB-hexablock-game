import { TraySlot } from './tray-slot';

/**
 * The pieces on offer (LIN-02): a slot keeps its place once used, so the others do not move under the player's
 * finger, and `slots()` says how many there are and which are used, so the screen needs no tray size of its
 * own. `TPiece` is unbounded: the tray only holds pieces.
 */
export class Tray<TPiece> {
  private constructor(private readonly places: readonly TraySlot<TPiece>[]) {}

  /** A tray with every piece on offer. */
  static of<TPiece>(pieces: readonly TPiece[]): Tray<TPiece> {
    return new Tray(pieces.map((p) => new TraySlot(p, false)));
  }

  /** Every slot in order, used or not. */
  slots(): readonly TraySlot<TPiece>[] {
    return this.places;
  }

  /** The piece in `slot`, or `undefined` when it was used or does not exist. */
  piece(slot: number): TPiece | undefined {
    const place = this.places[slot];
    return place && !place.isUsed ? place.piece : undefined;
  }

  /** The pieces still on offer. */
  pieces(): TPiece[] {
    return this.places.filter((s) => !s.isUsed).map((s) => s.piece);
  }

  /** This tray with the piece of `slot` on the board. */
  use(slot: number): Tray<TPiece> {
    return this.marked(slot, true);
  }

  /** This tray with the piece of `slot` back on offer. */
  release(slot: number): Tray<TPiece> {
    return this.marked(slot, false);
  }

  get isUsedUp(): boolean {
    return this.places.every((s) => s.isUsed);
  }

  private marked(slot: number, isUsed: boolean): Tray<TPiece> {
    return new Tray(this.places.map((s, i) => (i === slot ? new TraySlot(s.piece, isUsed) : s)));
  }
}
