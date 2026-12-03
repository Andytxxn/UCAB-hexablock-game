import { LevelProgress } from './level-progress';
import { LevelRecord } from './level-record';
import { LevelState } from './level-state';
import { ILevelUnlockPolicy } from './level-unlock-policy';

/**
 * Levels unlock in order (team decision, FUN-02): a played level keeps its own state, the first level is
 * always open, and any other opens once the one before it is completed.
 */
export class PreviousLevelCompletedUnlock implements ILevelUnlockPolicy {
  stateOf(progress: LevelProgress<LevelRecord>, level: number): LevelState {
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
}
