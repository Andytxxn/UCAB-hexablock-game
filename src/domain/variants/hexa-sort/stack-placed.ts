import { GameEvent } from '../../engine/game-event';
import { HexCoord } from '../../hex/hex-coord';

/** The offered stack went on an empty `cell` (SRT-02), before any transfer. */
export class StackPlaced extends GameEvent {
  constructor(readonly cell: HexCoord) {
    super();
  }
}
