/**
 * One place of a tray: its piece, and whether the piece is on the board. A used slot keeps its piece, so a
 * variant that lets the player take a piece back (Hexa Fit) only releases the slot.
 */
export class TraySlot<TPiece> {
  constructor(
    readonly piece: TPiece,
    readonly isUsed: boolean,
  ) {}
}
