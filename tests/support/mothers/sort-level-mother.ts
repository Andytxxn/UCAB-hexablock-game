import { Difficulty } from '@/domain/levels/difficulty';
import { SortLevelBuilder } from '@/domain/variants/hexa-sort/sort-level-builder';
import { SortLevel } from '@/domain/variants/hexa-sort/sort-level';

/** Object Mother: Hexa Sort levels, built with the level builder so they hold the rules of a level. */
export class SortLevelMother {
  /** Level 1, of color1 and color6 stacks, won at this many goals. */
  static withGoals(goals = 2): SortLevel {
    return SortLevelMother.builder().goals(goals).build();
  }

  /** The builder of that level, one step before `build()`, for a Testing API to break one rule of it. */
  static builder(): SortLevelBuilder {
    return new SortLevelBuilder()
      .level('sort-1', 1, Difficulty.Easy)
      .goals(2)
      .colors(['color1', 'color6']);
  }
}
