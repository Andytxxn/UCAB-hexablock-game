/** One place of a tray: its piece, and whether the piece is already on the board. */
export class TraySlot<TPiece> {
  constructor(
    readonly piece: TPiece,
    readonly isUsed: boolean,
  ) {}
}
