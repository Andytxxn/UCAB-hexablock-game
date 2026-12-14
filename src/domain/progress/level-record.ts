import { LevelState } from './level-state';

/**
 * What a level-based game keeps of one level: its number and how far the player got. A variant's stats
 * extend it with what it measures (stars, score, moves, time), so a record is the best result on its level.
 * Which result is best is the stats' own `isBetterThan`; it must rank a completed result above one that did
 * not complete the level (team decision), or a completed level would go back to unlocked. A level with a
 * record has been played, so it is never locked.
 */
export interface LevelRecord {
  /** The level's number in its game, from 1. */
  readonly number: number;
  readonly state: LevelState.Unlocked | LevelState.Completed;
}
