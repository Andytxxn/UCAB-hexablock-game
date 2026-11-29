import { InvalidValueError } from './invalid-value-error';

const MAX_UINT32 = 2 ** 32 - 1;

/** Seed of the random draws of one match: the same seed replays the same match. */
export class Seed {
  private constructor(readonly value: number) {}

  static of(value: number): Seed {
    if (!Number.isInteger(value) || value < 0 || value > MAX_UINT32) {
      throw new InvalidValueError(`Seed must be an unsigned 32-bit integer, got ${value}`);
    }
    return new Seed(value);
  }
}
