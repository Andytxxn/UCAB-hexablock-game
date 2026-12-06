import { HexCoord } from '../../hex/hex-coord';
import { Piece } from '../../hex/piece';

/** The content of a Hexa Fit cell: the id of the piece covering it (§1.5). */
export type PieceId = string;

/** One of a level's pieces (FIT-01): its id and its shape, turned the way the player left it. Immutable. */
export class FitPiece {
  constructor(
    readonly id: PieceId,
    readonly shape: Piece,
  ) {}

  /** The same piece turned 60° counterclockwise (FIT-03). */
  rotated(): FitPiece {
    return new FitPiece(this.id, this.shape.rotate60());
  }

  placedAt(origin: HexCoord): HexCoord[] {
    return this.shape.placedAt(origin);
  }
}
