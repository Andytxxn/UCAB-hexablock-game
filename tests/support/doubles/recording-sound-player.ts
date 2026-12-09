import { ISoundPlayer, SoundEffect } from '@/application/ports/out/sound-player';

/** Keeps every effect it is asked to play, and whether it is muted or playing music. */
export class RecordingSoundPlayer implements ISoundPlayer {
  readonly played: SoundEffect[] = [];
  muted = false;
  musicStarted = false;

  play(effect: SoundEffect): void {
    this.played.push(effect);
  }

  startMusic(): void {
    this.musicStarted = true;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
  }
}
