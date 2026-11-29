import { requireNaturalNumber } from './invalid-value-error';

/** Points earned by one turn. Never negative. */
export class Points {
  private constructor(readonly value: number) {}

  static readonly none = new Points(0);

  static of(value: number): Points {
    return new Points(requireNaturalNumber(value, 'Points'));
  }
}

/** Accumulated score of a match. Never negative; it only grows by adding points. */
export class Score {
  private constructor(readonly value: number) {}

  static readonly zero = new Score(0);

  static of(value: number): Score {
    return new Score(requireNaturalNumber(value, 'Score'));
  }

  add(points: Points): Score {
    return new Score(this.value + points.value);
  }

  equals(other: Score): boolean {
    return this.value === other.value;
  }
}
