import { LevelProgress } from './level-progress';
import { LevelState } from './level-state';

/**
 * Levels unlock in order: a played level keeps its own state, the first level is always open, and any
 * other opens once the one before it is completed.
 */
export function levelState<TStats>(progress: LevelProgress<TStats>, level: number): LevelState {
  const recordOf = (n: number) => progress.levels.find((record) => record.number === n);
  const record = recordOf(level);
  if (record) {
    return record.state;
  }
  if (level === 1 || recordOf(level - 1)?.state === LevelState.Completed) {
    return LevelState.Unlocked;
  }
  return LevelState.Locked;
}
