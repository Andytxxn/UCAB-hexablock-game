import { IComparable } from '../../progress/comparable';

/** What a Hexa Merge match measures: its score. The higher score is the better match (team decision 2026-12-03). */
export class MergeStats implements IComparable<MergeStats> {
  constructor(readonly score: number) {}

  isBetterThan(other: MergeStats): boolean {
    return this.score > other.score;
  }

  plus(points: number): MergeStats {
    return new MergeStats(this.score + points);
  }
}
