import { GameEvent } from '../../engine/game-event';
import { HexCoord } from '../../hex/hex-coord';
import { ISortEventVisitor } from './sort-event-visitor';

/**
 * The top run of the stack on `cell` reached the clearing size and its `tokens` tokens left the board: one goal
 * met (SRT-04).
 */
export class StackCleared extends GameEvent {
  constructor(
    readonly cell: HexCoord,
    readonly tokens: number,
  ) {
    super();
  }

  accept(visitor: ISortEventVisitor): void {
    visitor.stackCleared?.(this);
  }
}
