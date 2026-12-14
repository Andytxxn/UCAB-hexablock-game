import type { AudioPlayer } from 'expo-audio';

import { SoundEffect } from '@/application/ports/out/sound-player';
import { ExpoSoundPlayer } from '@/infrastructure/audio/expo-sound-player';

// The adapter only needs expo-audio's player factory, which each test replaces with a player of its own.
jest.mock('expo-audio', () => ({ createAudioPlayer: jest.fn() }));

/** A device player that records when it starts and rewinds only when the test says so. */
class SlowRewindPlayer {
  started = 0;
  loop = false;
  playing = false;
  private rewound: () => void = () => undefined;

  seekTo(): Promise<void> {
    return new Promise((resolve) => {
      this.rewound = resolve;
    });
  }

  play(): void {
    this.started += 1;
  }

  pause(): void {}

  /** The device finishes rewinding the clip. */
  async finishRewinding(): Promise<void> {
    this.rewound();
    await Promise.resolve();
    await Promise.resolve();
  }
}

const SOURCES = {
  [SoundEffect.Move]: 1,
  [SoundEffect.Clear]: 2,
  [SoundEffect.Win]: 3,
  [SoundEffect.Lose]: 4,
};

describe('Sound on the device (FUN-10)', () => {
  it('should_start_the_effect_only_once_it_is_rewound_when_the_effect_plays', async () => {
    // Arrange: the device rewinds a clip later than it is asked to
    const device = new SlowRewindPlayer();
    const sound = new ExpoSoundPlayer(SOURCES, 5, () => device as unknown as AudioPlayer);
    sound.setMuted(false);

    // Act
    sound.play(SoundEffect.Clear);
    const startedBeforeTheRewind = device.started;
    await device.finishRewinding();

    // Assert: a clip that already ended stays silent if it starts before the rewind
    expect(startedBeforeTheRewind).toBe(0);
    expect(device.started).toBe(1);
  });
});
