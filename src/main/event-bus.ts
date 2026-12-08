import { GameEventBus } from '@/domain/engine/game-event-bus';

/** One bus for every match, so listeners (audio, analytics) subscribe once. */
export const EVENT_BUS = new GameEventBus();
