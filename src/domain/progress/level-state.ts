/** Where a player stands on a level, from locked to completed. A level never goes back. */
export enum LevelState {
  Locked = 'locked',
  Unlocked = 'unlocked',
  Completed = 'completed',
}
