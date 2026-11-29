import { InvalidValueError } from './invalid-value-error';

/** Stars earned on a level, from 0 to 3. */
export class Stars {
  private constructor(readonly value: number) {}

  static of(value: number): Stars {
    if (!Number.isInteger(value) || value < 0 || value > 3) {
      throw new InvalidValueError(`Stars must be an integer from 0 to 3, got ${value}`);
    }
    return new Stars(value);
  }

  /** The higher of the two: a level record never loses stars. */
  max(other: Stars): Stars {
    return other.value > this.value ? other : this;
  }

  equals(other: Stars): boolean {
    return this.value === other.value;
  }
}
