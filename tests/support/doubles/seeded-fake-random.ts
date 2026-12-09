import { IRandom } from '@/domain/engine/random';

/**
 * A value that changes with the seed and the draw and repeats for the same pair, as the real generator
 * does, with none of its hashing. For the tests where the seed matters; `FakeRandom` ignores it.
 */
export class SeededFakeRandom implements IRandom {
  at(seed: number, draw: number): number {
    return ((seed * 31 + draw * 17) % 100) / 100;
  }
}
