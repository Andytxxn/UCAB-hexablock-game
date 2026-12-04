import { GameEvent } from '../../engine/game-event';

/** A stack reached the clearing run and left the board with its `tokens` tokens: one goal met (SRT-04). */
export class StackCleared extends GameEvent {
  constructor(readonly tokens: number) {
    super();
  }
}
