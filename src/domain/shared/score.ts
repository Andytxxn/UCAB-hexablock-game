/**
 * Value object: the points a match has earned so far. It starts at zero and only grows, one turn at a
 * time; adding returns a new score and never changes this one.
 */
export class Score {
  private constructor(readonly value: number) {}

  static zero(): Score {
    return new Score(0);
  }

  /** The points of one turn: a whole number, never negative. */
  add(points: number): Score {
    if (!Number.isInteger(points) || points < 0) {
      throw new RangeError(`A turn scores a whole number of points, never negative: ${points}`);
    }
    return new Score(this.value + points);
  }
}
