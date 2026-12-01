import { LevelState } from './level-state';

/**
 * A player's best result on one level. A level with a record has been played, so it is never locked.
 * `TStats` is whatever the variant measures (stars, score, moves, time); which result is best is its
 * progress model's decision.
 */
export interface LevelRecord<TStats> {
  /** The level's number in its game, from 1. */
  readonly number: number;
  readonly state: LevelState.Unlocked | LevelState.Completed;
  readonly best: TStats;
}
