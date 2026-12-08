import { ISoundPlayer, SoundEffect } from '@/application/ports/out/sound-player';
import { GameEvent } from '@/domain/engine/game-event';
import { IGameEventListener } from '@/domain/engine/game-event-bus';

/** The class of a domain event, used as the key of the sound table. */
export type GameEventType = abstract new (...args: never[]) => GameEvent;

/**
 * Observer of the game event bus (FUN-10): plays the effect the table maps to each event. The table is built in
 * the composition root, so a new variant only adds rows to it; an event with no row plays nothing.
 */
export class SoundEffectListener implements IGameEventListener {
  constructor(
    private readonly sounds: ReadonlyMap<GameEventType, SoundEffect>,
    private readonly player: ISoundPlayer,
  ) {}

  on(event: GameEvent): void {
    const effect = this.sounds.get(event.constructor as GameEventType);
    if (effect !== undefined) this.player.play(effect);
  }
}
