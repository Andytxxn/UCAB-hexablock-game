import { requireNaturalNumber } from './invalid-value-error';

/** Points earned by one turn. Never negative. */
export class Points {
  private constructor(readonly value: number) {}

  static of(value: number): Points {
    return new Points(requireNaturalNumber(value, 'Points'));
  }
}

/** Accumulated score of a match. Never negative; it only grows by adding points. */
export class Score {
  private constructor(readonly value: number) {}

  static of(value: number): Score {
    return new Score(requireNaturalNumber(value, 'Score'));
  }

  add(points: Points): Score {
    return new Score(this.value + points.value);
  }

  /** The higher of the two: a best score or a high score never goes down. */
  max(other: Score): Score {
    return other.value > this.value ? other : this;
  }

  equals(other: Score): boolean {
    return this.value === other.value;
  }
}
