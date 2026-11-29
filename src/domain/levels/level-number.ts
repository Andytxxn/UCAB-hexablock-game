import { InvalidValueError } from '../shared/invalid-value-error';

/** Position of a level in its game, from 1. Levels unlock in this order. */
export class LevelNumber {
  private constructor(readonly value: number) {}

  static of(value: number): LevelNumber {
    if (!Number.isInteger(value) || value < 1) {
      throw new InvalidValueError(`Level number must be an integer >= 1, got ${value}`);
    }
    return new LevelNumber(value);
  }

  equals(other: LevelNumber): boolean {
    return this.value === other.value;
  }
}
