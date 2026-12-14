import { IMove } from '../../engine/move';
import { HexCoord } from '../../hex/hex-coord';

/** The move of Hexa Sort: put the offered stack on an empty cell (SRT-02). */
export class PlaceStackMove implements IMove {
  constructor(readonly cell: HexCoord) {}
}
