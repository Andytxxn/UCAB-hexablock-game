import { TrayPiece } from './tray-piece';

/** The pieces on offer (LIN-02): a slot keeps its place once used, so the others do not move under the player's finger. */
export class Tray {
  constructor(private readonly slots: readonly (TrayPiece | undefined)[]) {}

  /** The piece in `slot`, or `undefined` when it was used or does not exist. */
  piece(slot: number): TrayPiece | undefined {
    return this.slots[slot];
  }

  /** The pieces still on offer. */
  pieces(): TrayPiece[] {
    return this.slots.filter((p): p is TrayPiece => p !== undefined);
  }

  /** This tray with `slot` used. */
  without(slot: number): Tray {
    return new Tray(this.slots.map((p, i) => (i === slot ? undefined : p)));
  }

  get isUsedUp(): boolean {
    return this.pieces().length === 0;
  }
}
