import { GameEvent } from '@/domain/engine/game-event';
import { IGameEventListener } from '@/domain/engine/game-event-bus';

/** Keeps every event it hears, in order. */
export class RecordingListener implements IGameEventListener {
  readonly heard: GameEvent[] = [];

  on(event: GameEvent): void {
    this.heard.push(event);
  }

  /** Forgets what it heard, so what comes next is only what the next move announces. */
  clear(): void {
    this.heard.length = 0;
  }

  /** The events of one kind. By class, because Jest's `toEqual` cannot tell two events with no data apart. */
  ofType<T extends GameEvent>(type: abstract new (...args: never[]) => T): T[] {
    return this.heard.filter((event): event is T => event instanceof type);
  }
}
