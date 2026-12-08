import { GameEvent } from '../../engine/game-event';
import { HexDirection } from '../../hex/hex-direction';

/** A slide towards `direction` moved the tiles (MRG-02), whether or not any merged. */
export class TilesSlid extends GameEvent {
  constructor(readonly direction: HexDirection) {
    super();
  }
}
