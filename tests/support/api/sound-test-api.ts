import { GameEventType, SoundEffectListener } from '@/application/listeners/sound-effect-listener';
import { SoundEffect } from '@/application/ports/out/sound-player';
import { GameEvent, GameLost, GameWon } from '@/domain/engine/game-event';
import { GameEventBus } from '@/domain/engine/game-event-bus';
import { RecordingSoundPlayer } from '@tests/support/doubles/recording-sound-player';

/** Something a match announces. */
export type Announcement = 'the victory' | 'the defeat';

const EVENTS: Record<Announcement, () => GameEvent> = {
  'the victory': () => new GameWon(),
  'the defeat': () => new GameLost(),
};

/**
 * Testing API of the sound effects (FUN-10): the listener that plays the effect of what a match announces.
 * Only the victory has an effect here, the one of winning; the sound player records what it is asked to
 * play, because playing a sound is the behaviour.
 */
export class SoundTestAPI {
  private readonly player = new RecordingSoundPlayer();
  private readonly sounds = new Map<GameEventType, SoundEffect>([[GameWon, SoundEffect.Win]]);

  /** The match announces it on the bus the sound listener is subscribed to. */
  whenTheMatchAnnounces(announcement: Announcement): this {
    const bus = new GameEventBus();
    bus.subscribe(new SoundEffectListener(this.sounds, this.player));
    bus.publish(EVENTS[announcement]());
    return this;
  }

  thenTheEffectsPlayedAre(...effects: `${SoundEffect}`[]): this {
    expect(this.player.played).toEqual(effects);
    return this;
  }

  thenNothingIsPlayed(): this {
    expect(this.player.played).toEqual([]);
    return this;
  }
}
