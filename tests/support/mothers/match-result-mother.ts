import { LevelState } from '@/domain/progress/level-state';
import { FitStats } from '@/domain/variants/hexa-fit/fit-stats';
import { LinesStats } from '@/domain/variants/hexa-lines/lines-stats';
import { MergeStats } from '@/domain/variants/hexa-merge/merge-stats';
import { SortStats } from '@/domain/variants/hexa-sort/sort-stats';

/** The result of a Hexa Fit level as a test writes it. No stars means the level was not completed. */
export interface FitResult {
  readonly stars: number;
  readonly score: number;
}

/** The result of a Hexa Sort level as a test writes it. */
export interface SortResult {
  readonly completed: boolean;
  readonly score: number;
}

/** Object Mother: the result of a finished match of each variant, the way its progress keeps it. */
export class MatchResultMother {
  static linesScoring(score: number): LinesStats {
    return new LinesStats(score, 0);
  }

  static mergeScoring(score: number): MergeStats {
    return new MergeStats(score);
  }

  /** A level solved in 2 moves and 30 seconds. */
  static fit({ stars, score }: FitResult, level = 1): FitStats {
    const state = stars > 0 ? LevelState.Completed : LevelState.Unlocked;
    return new FitStats(level, state, stars, 2, 30, score);
  }

  static sort({ completed, score }: SortResult, level = 1): SortStats {
    return new SortStats(level, completed ? LevelState.Completed : LevelState.Unlocked, score);
  }
}
