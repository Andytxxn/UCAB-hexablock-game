import { GameEvent } from '../../engine/game-event';

/** The cascade of one move moved `tokens` tokens between stacks (SRT-03). */
export class TokensTransferred extends GameEvent {
  constructor(readonly tokens: number) {
    super();
  }
}
