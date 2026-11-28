import { InvalidValueError } from './invalid-value-error';
import { Score } from './score';

/** Stars earned on a level, from 0 to 3. */
export class Stars {
  private constructor(readonly value: number) {}

  static of(value: number): Stars {
    if (!Number.isInteger(value) || value < 0 || value > 3) {
      throw new InvalidValueError(`Stars must be an integer from 0 to 3, got ${value}`);
    }
    return new Stars(value);
  }
}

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
