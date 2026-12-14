/** The sounds of a match, named for what happened in general terms so any variant can map its events to them. */
export enum SoundEffect {
  Move = 'move',
  Clear = 'clear',
  Win = 'win',
  Lose = 'lose',
}

/** Output port for audio (FUN-10): short effects, looping background music, and muting both. */
export interface ISoundPlayer {
  play(effect: SoundEffect): void;
  /** Starts the background music in a loop; calling it again never plays a second track. */
  startMusic(): void;
  setMuted(muted: boolean): void;
}
