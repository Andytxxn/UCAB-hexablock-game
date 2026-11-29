import { GameEvent } from './game-event';

export interface IGameEventListener {
  on(event: GameEvent): void;
}

/**
 * Observer: delivers the domain events of a match to whoever listens (audio, analytics). A single
 * instance is injected into every engine, so listeners subscribe once at startup.
 */
export class GameEventBus {
  private readonly listeners: IGameEventListener[] = [];

  subscribe(listener: IGameEventListener): void {
    this.listeners.push(listener);
  }

  publish(event: GameEvent): void {
    this.listeners.forEach((listener) => listener.on(event));
  }
}
