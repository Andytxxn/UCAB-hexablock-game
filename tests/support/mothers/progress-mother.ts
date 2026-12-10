import { EndlessProgress } from '@/domain/progress/endless-progress';
import { LevelProgress } from '@/domain/progress/level-progress';
import { HEXA_LINES } from '@/domain/variants/hexa-lines/hexa-lines-id';
import { LinesStats } from '@/domain/variants/hexa-lines/lines-stats';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';
import { SortStats } from '@/domain/variants/hexa-sort/sort-stats';

import { MatchResultMother } from './match-result-mother';

/** Object Mother: the progress of an endless game, told with Hexa Lines. */
export class EndlessProgressMother {
  static neverPlayed(): EndlessProgress<LinesStats> {
    return { gameId: HEXA_LINES };
  }

  static withAHighScoreOf(score: number): EndlessProgress<LinesStats> {
    return { gameId: HEXA_LINES, best: MatchResultMother.linesScoring(score) };
  }
}

/** Object Mother: the progress of a level game, told with Hexa Sort. */
export class LevelProgressMother {
  static neverPlayed(): LevelProgress<SortStats> {
    return { gameId: HEXA_SORT, levels: [] };
  }

  /** The same progress with the record of one more level, kept by level number. */
  static alsoWith(progress: LevelProgress<SortStats>, record: SortStats): LevelProgress<SortStats> {
    const levels = [...progress.levels, record].sort((a, b) => a.number - b.number);
    return { ...progress, levels };
  }
}
