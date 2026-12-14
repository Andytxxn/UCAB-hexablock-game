import { IMove } from '../../engine/move';
import { HexDirection } from '../../hex/hex-direction';

/** The move of Hexa Merge: slide every tile towards one of the 6 directions (MRG-02). */
export class SlideMove implements IMove {
  constructor(readonly direction: HexDirection) {}
}
