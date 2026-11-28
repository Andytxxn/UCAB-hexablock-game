import { GameEvent } from '@/domain/engine/game-event';
import { IGameEventListener } from '@/domain/engine/game-event-bus';

/** Keeps every event it hears, in order. */
export class RecordingListener implements IGameEventListener {
  readonly heard: GameEvent[] = [];

  on(event: GameEvent): void {
    this.heard.push(event);
  }
}
