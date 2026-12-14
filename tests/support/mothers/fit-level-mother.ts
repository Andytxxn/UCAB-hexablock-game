import { Difficulty } from '@/domain/levels/difficulty';
import { FitLevelBuilder } from '@/domain/variants/hexa-fit/fit-level-builder';
import { FitLevel } from '@/domain/variants/hexa-fit/fit-level';

/** Object Mother: Hexa Fit levels, built with the level builder so they hold the rules of a level. */
export class FitLevelMother {
  /**
   * Level 1: a figure of 5 cells and its two pieces, with a par of 2 moves and 60 seconds.
   * Piece `a` is a bar of 2 running east; piece `b` is a bent piece of 3 (east, then south-east), which
   * faces 6 different ways. Solved by `a` on [0, 0] and `b` on [0, 1].
   */
  static twoPiecesInAFigureOfFive(): FitLevel {
    return FitLevelMother.builderOfTwoPiecesInAFigureOfFive().build();
  }

  /** The builder of that level, one step before `build()`, for a Testing API to break one rule of it. */
  // prettier-ignore
  static builderOfTwoPiecesInAFigureOfFive(): FitLevelBuilder {
    return new FitLevelBuilder()
      .level('fit-1', 1, Difficulty.Easy)
      .figure([[0, 0], [1, 0], [0, 1], [1, 1], [1, 2]])
      .piece('a', [[0, 0], [1, 0]])
      .piece('b', [[0, 0], [1, 0], [1, 1]])
      .par(2, 60);
  }

  /**
   * A figure of 2 cells running south-east and its only piece, `a`, a bar of 2 that comes running east:
   * it fits on [0, 0] only after two rotations.
   */
  // prettier-ignore
  static oneBarThatMustBeTurnedTwice(): FitLevel {
    return new FitLevelBuilder()
      .level('fit-2', 2, Difficulty.Easy)
      .figure([[0, 0], [0, 1]])
      .piece('a', [[0, 0], [1, 0]])
      .par(3, 60)
      .build();
  }
}
