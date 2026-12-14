import { IGameEventVisitor } from '../../engine/game-event';
import { StackCleared } from './stack-cleared';
import { StackPlaced } from './stack-placed';
import { TokensTransferred } from './tokens-transferred';

/** Visitor of the events of Hexa Sort: the ones of every variant plus its own. Every handler is optional. */
export interface ISortEventVisitor extends IGameEventVisitor {
  stackPlaced?(event: StackPlaced): void;
  tokensTransferred?(event: TokensTransferred): void;
  stackCleared?(event: StackCleared): void;
}
