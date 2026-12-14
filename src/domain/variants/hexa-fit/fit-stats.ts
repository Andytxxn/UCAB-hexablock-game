import { IComparable } from '../../progress/comparable';
import { LevelRecord } from '../../progress/level-record';
import { LevelState } from '../../progress/level-state';

/**
 * What a Hexa Fit match measures, and the record of its level: whether it was completed, its stars, moves and
 * seconds, and the score they add up to. The score is the only criterion (team decision 2026-12-05): it is what
 * the leaderboard ranks, and a level not completed scores 0, so a completed result always wins.
 */
export class FitStats implements LevelRecord, IComparable<FitStats> {
  constructor(
    readonly number: number,
    readonly state: LevelState.Unlocked | LevelState.Completed,
    readonly stars: number,
    readonly moves: number,
    readonly seconds: number,
    readonly score: number,
  ) {}

  isBetterThan(other: FitStats): boolean {
    return this.score > other.score;
  }
}
