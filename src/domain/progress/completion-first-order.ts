import { IComparable } from './comparable';
import { LevelRecord } from './level-record';
import { ILevelRecordOrder } from './level-record-order';
import { LevelState } from './level-state';

/**
 * The default ranking (team decision): completing a level beats any result that did not, so a completed
 * level never goes back; between results with the same state, the variant's stats decide.
 */
export class CompletionFirstOrder<
  TStats extends LevelRecord & IComparable<TStats>,
> implements ILevelRecordOrder<TStats> {
  isBetter(candidate: TStats, current: TStats): boolean {
    if (candidate.state !== current.state) {
      return candidate.state === LevelState.Completed;
    }
    return candidate.isBetterThan(current);
  }
}
