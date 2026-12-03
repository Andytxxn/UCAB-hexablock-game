import { IComparable } from '../progress/comparable';
import { LevelRecord } from './level-record';
import { ILevelRecordOrder } from './level-record-order';
import { LevelState } from './level-state';

/**
 * The default ranking (team decision): completing a level beats any result that did not, so a completed
 * level never goes back; between results with the same state, the variant's stats decide.
 */
export class CompletionFirstOrder<
  TRecord extends LevelRecord & IComparable<TRecord>,
> implements ILevelRecordOrder<TRecord> {
  isBetter(candidate: TRecord, current: TRecord): boolean {
    if (candidate.state !== current.state) {
      return candidate.state === LevelState.Completed;
    }
    return candidate.isBetterThan(current);
  }
}
