import { GameEvent } from '@/domain/engine/game-event';
import { IGameEventListener } from '@/domain/engine/game-event-bus';
import { AppEventVisitor } from '@/main/sound-table';
import { IFakeEventVisitor } from '@tests/support/doubles/fake-variant';

/** Every event the tests hear: the ones of the app's variants and the fake variant's. */
type HeardVisitor = AppEventVisitor & IFakeEventVisitor;
type Handler = keyof HeardVisitor;
type EventOf<THandler extends Handler> = Parameters<NonNullable<HeardVisitor[THandler]>>[0];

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

  /**
   * The events of one kind, named by the visitor handler that receives them (`'linesCleared'`). By kind, because
   * Jest's `toEqual` cannot tell two events with no data apart.
   */
  ofType<THandler extends Handler>(handler: THandler): EventOf<THandler>[] {
    const found: EventOf<THandler>[] = [];
    const visitor: Record<string, (event: EventOf<THandler>) => void> = {
      [handler]: (event) => void found.push(event),
    };
    this.heard.forEach((event) => event.accept(visitor));
    return found;
  }
}
