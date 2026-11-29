import { Score } from './score';
import { Stars } from './stars';

/** Result of a finished match: its score and, for the variants that award them, its stars. */
export class FinalScore {
  private constructor(
    readonly score: Score,
    readonly stars: Stars | null,
  ) {}

  static of(score: Score, stars: Stars | null = null): FinalScore {
    return new FinalScore(score, stars);
  }
}
