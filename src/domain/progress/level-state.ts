/** Where a player stands on a level. Closed set, ordered locked < unlocked < completed. */
export class LevelState {
  private constructor(
    readonly value: 'locked' | 'unlocked' | 'completed',
    private readonly rank: number,
  ) {}

  static readonly locked = new LevelState('locked', 0);
  static readonly unlocked = new LevelState('unlocked', 1);
  static readonly completed = new LevelState('completed', 2);

  /** The further of the two: a level never goes back once unlocked or completed. */
  max(other: LevelState): LevelState {
    return other.rank > this.rank ? other : this;
  }
}
