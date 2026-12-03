import { LevelState } from './level-state';

/**
 * What a level-based game keeps of one level: its number and how far the player got. A variant's stats
 * extend it with what it measures (stars, score, moves, time), so a record is the best result on its level;
 * which result is best is the progress model's decision. A level with a record has been played, so it is
 * never locked.
 */
export interface LevelRecord {
  /** The level's number in its game, from 1. */
  readonly number: number;
  readonly state: LevelState.Unlocked | LevelState.Completed;
}
