import { IRandom } from '@/domain/engine/random';

/** Returns the given values by draw index, whatever the seed; past the end, the last one. */
export class FakeRandom implements IRandom {
  constructor(private readonly values: readonly number[]) {}

  at(_seed: number, draw: number): number {
    return this.values[Math.min(draw, this.values.length - 1)];
  }
}
