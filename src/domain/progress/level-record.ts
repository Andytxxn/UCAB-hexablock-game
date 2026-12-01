import { LevelState } from './level-state';

/** A player's best result on one level. A level with a record has been played, so it is never locked. */
export interface LevelRecord {
  /** The level's number in its game, from 1. */
  readonly number: number;
  readonly state: LevelState.Unlocked | LevelState.Completed;
  readonly bestStars: number;
  readonly bestScore: number;
}
