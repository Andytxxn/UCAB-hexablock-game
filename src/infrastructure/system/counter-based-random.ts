import { IRandom } from '@/domain/pieces/random';

const GOLDEN_GAMMA = 0x9e3779b9;
const TWO_POW_32 = 2 ** 32;

/**
 * MurmurHash3's 32-bit finalizer (Austin Appleby, public domain): scrambles every input bit into every
 * output bit, which is what turns a plain counter into a random-looking value.
 */
const fmix32 = (h: number): number => {
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
};

/**
 * Counter-based generator (Salmon et al., "Parallel Random Numbers: As Easy as 1, 2, 3", SC '11): the value
 * is a hash of (seed, draw), so it keeps no state. The draw walks a SplitMix-style sequence (Steele, Lea and
 * Flood, "Fast Splittable Pseudorandom Number Generators", OOPSLA '14): start at the scrambled seed, step by
 * the golden-ratio gamma, scramble each step.
 */
export class CounterBasedRandom implements IRandom {
  at(seed: number, draw: number): number {
    return fmix32((fmix32(seed) + Math.imul(draw, GOLDEN_GAMMA)) | 0) / TWO_POW_32;
  }
}
