import { GameEvent } from '../../engine/game-event';
import { HexCoord } from '../../hex/hex-coord';
import { ISortEventVisitor } from './sort-event-visitor';

/**
 * One transfer of a cascade (SRT-03): the top run of the stack on `from`, `tokens` tokens, moved onto the stack
 * on `to`. A move announces one per transfer, in the order they happened.
 */
export class TokensTransferred extends GameEvent {
  constructor(
    readonly from: HexCoord,
    readonly to: HexCoord,
    readonly tokens: number,
  ) {
    super();
  }

  accept(visitor: ISortEventVisitor): void {
    visitor.tokensTransferred?.(this);
  }
}
