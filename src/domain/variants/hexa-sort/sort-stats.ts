import { IComparable } from '../../progress/comparable';
import { LevelRecord } from '../../progress/level-record';
import { LevelState } from '../../progress/level-state';

/**
 * What a Hexa Sort match measures, and the record of its level: the level, whether it was completed and the
 * score. A completed result beats one that did not complete, then the higher score wins (team decision
 * 2026-12-04).
 */
export class SortStats implements LevelRecord, IComparable<SortStats> {
  constructor(
    readonly number: number,
    readonly state: LevelState.Unlocked | LevelState.Completed,
    readonly score: number,
  ) {}

  isBetterThan(other: SortStats): boolean {
    if (this.state !== other.state) return this.state === LevelState.Completed;
    return this.score > other.score;
  }
}
