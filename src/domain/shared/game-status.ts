/** Whether a match is still being played, or how it ended. Closed set: compare by identity. */
export class GameStatus {
  private constructor(readonly value: 'playing' | 'won' | 'lost') {}

  static readonly playing = new GameStatus('playing');
  static readonly won = new GameStatus('won');
  static readonly lost = new GameStatus('lost');

  isOver(): boolean {
    return this !== GameStatus.playing;
  }
}
