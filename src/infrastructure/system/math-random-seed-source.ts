import { ISeedSource } from '@/domain/engine/seed-source';

const TWO_POW_32 = 2 ** 32;

/**
 * The seed of each new match (MRG-08): an unsigned 32-bit integer, the range CounterBasedRandom hashes.
 * Only the seed is taken from the platform's generator; every draw of the match then comes from the seed,
 * so the match stays reproducible. `uniform` returns a value in [0, 1); tests give a fixed one.
 */
export class MathRandomSeedSource implements ISeedSource {
  constructor(private readonly uniform: () => number = Math.random) {}

  next(): number {
    return Math.floor(this.uniform() * TWO_POW_32);
  }
}
