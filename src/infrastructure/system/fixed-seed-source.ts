import { ISeedSource } from '@/domain/pieces/seed-source';

const MAX_SEED = 2 ** 32 - 1;

/**
 * The same seed for every match (MRG-08): with the app's generator, a match started from it and played with
 * the same moves is the same match again. For reproducing a match while developing (`npm start -- --seed 7`);
 * a released app leaves the seed to `MathRandomSeedSource`.
 */
export class FixedSeedSource implements ISeedSource {
  constructor(private readonly seed: number) {}

  next(): number {
    return this.seed;
  }
}

/**
 * The seed source of the app: `configured` (the `--seed` of the start command, which reaches the app as
 * `EXPO_PUBLIC_MATCH_SEED`) fixes the seed when it is a whole number from 0 to 4294967295, the range
 * `CounterBasedRandom` hashes. Without it, or with anything else, the seed is left to `ofTheApp`.
 */
export function configuredSeedSource(
  configured: string | undefined,
  ofTheApp: ISeedSource,
): ISeedSource {
  const text = configured?.trim() ?? '';
  const seed = Number(text);
  return /^\d+$/.test(text) && seed <= MAX_SEED ? new FixedSeedSource(seed) : ofTheApp;
}
