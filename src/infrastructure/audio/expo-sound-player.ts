import { AudioPlayer, AudioSource, createAudioPlayer } from 'expo-audio';

import { ISoundPlayer, SoundEffect } from '@/application/ports/out/sound-player';

type CreatePlayer = (source: AudioSource) => AudioPlayer;

/**
 * Adapter of the sound port over expo-audio. Audio is a nicety: any failure (a browser that blocks sound until the
 * first tap, a missing codec) is swallowed and the game goes on silently. It starts muted, so nothing sounds
 * before the saved preferences are applied.
 */
export class ExpoSoundPlayer implements ISoundPlayer {
  private readonly effects = new Map<SoundEffect, AudioPlayer>();
  private music: AudioPlayer | undefined;
  private musicWanted = false;
  private muted = true;

  constructor(
    private readonly sources: Readonly<Record<SoundEffect, AudioSource>>,
    private readonly musicSource: AudioSource,
    private readonly createPlayer: CreatePlayer = createAudioPlayer,
  ) {}

  play(effect: SoundEffect): void {
    if (this.muted) return;
    this.safely(() => {
      const player = this.effectPlayer(effect);
      // The rewind is asynchronous on a phone: a clip that already ended stays silent if it starts before it.
      void player
        .seekTo(0)
        .catch(() => undefined)
        .then(() => this.safely(() => player.play()));
    });
    // A browser lets sound play only after a user gesture; a move is one, so the music gets another chance.
    this.resumeMusic();
  }

  startMusic(): void {
    this.musicWanted = true;
    this.resumeMusic();
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) this.safely(() => this.music?.pause());
    else this.resumeMusic();
  }

  /** One music player for the app's whole life: calling this again never starts a second track. */
  private resumeMusic(): void {
    if (this.muted || !this.musicWanted) return;
    this.safely(() => {
      this.music ??= this.loopingMusic();
      if (!this.music.playing) this.music.play();
    });
  }

  private loopingMusic(): AudioPlayer {
    const music = this.createPlayer(this.musicSource);
    music.loop = true;
    return music;
  }

  private effectPlayer(effect: SoundEffect): AudioPlayer {
    const player = this.effects.get(effect) ?? this.createPlayer(this.sources[effect]);
    this.effects.set(effect, player);
    return player;
  }

  private safely(action: () => void): void {
    try {
      action();
    } catch {
      // No sound is better than a broken game.
    }
  }
}
