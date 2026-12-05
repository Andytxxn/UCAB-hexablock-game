import { GameEvent } from '../../engine/game-event';

/** A top run reached the clearing size and its `tokens` tokens left the board: one goal met (SRT-04). */
export class StackCleared extends GameEvent {
  constructor(readonly tokens: number) {
    super();
  }
}
