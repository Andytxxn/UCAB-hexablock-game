import { GameEvent } from '../../engine/game-event';
import { HexCoord } from '../../hex/hex-coord';
import { ISortEventVisitor } from './sort-event-visitor';

/** The offered stack went on an empty `cell` (SRT-02), before any transfer. */
export class StackPlaced extends GameEvent {
  constructor(readonly cell: HexCoord) {
    super();
  }

  accept(visitor: ISortEventVisitor): void {
    visitor.stackPlaced?.(this);
  }
}
