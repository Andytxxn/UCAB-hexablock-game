import { HexCoord } from '../../hex/hex-coord';
import { Piece } from '../../hex/piece';
import { Color } from './color';

/** A piece the tray offers (LIN-02): a polyhex in a fixed orientation, since the player cannot rotate it, and its colour. */
export class TrayPiece {
  constructor(
    readonly shape: Piece,
    readonly color: Color,
  ) {}

  /** The board cells the piece covers with its anchor on `origin`. */
  placedAt(origin: HexCoord): HexCoord[] {
    return this.shape.placedAt(origin);
  }
}
