import { IMove } from '../../engine/move';
import { HexCoord } from '../../hex/hex-coord';

/** The move of Hexa Lines: put the piece of a tray slot with its anchor on a cell (LIN-03). */
export class PlacePieceMove implements IMove {
  constructor(
    readonly slot: number,
    readonly origin: HexCoord,
  ) {}
}
