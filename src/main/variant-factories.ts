import { HexaFitFactory } from '@/domain/variants/hexa-fit/hexa-fit-factory';
import { HexaLinesFactory } from '@/domain/variants/hexa-lines/hexa-lines-factory';
import { HexaMergeFactory } from '@/domain/variants/hexa-merge/hexa-merge-factory';
import { HexaSortFactory } from '@/domain/variants/hexa-sort/hexa-sort-factory';
import { CounterBasedRandom } from '@/infrastructure/system/counter-based-random';
import { configuredSeedSource } from '@/infrastructure/system/fixed-seed-source';
import { MathRandomSeedSource } from '@/infrastructure/system/math-random-seed-source';
import { CLOCK } from './aspects';

const random = new CounterBasedRandom();
// `npm start -- --seed 7` (scripts/start.mjs) sets EXPO_PUBLIC_MATCH_SEED: every match starts from that seed
// (MRG-08). Without it each match gets a random seed.
const seeds = configuredSeedSource(process.env.EXPO_PUBLIC_MATCH_SEED, new MathRandomSeedSource());

/**
 * One Abstract Factory per variant, shared by the match (`VariantRegistry`) and the saving of its progress. A
 * factory keeps no state between matches (the seed and draw count live in each match's state), so one is enough.
 */
export const LINES_FACTORY = new HexaLinesFactory(random, seeds);
export const MERGE_FACTORY = new HexaMergeFactory(random, seeds);
export const SORT_FACTORY = new HexaSortFactory(random, seeds);
export const FIT_FACTORY = new HexaFitFactory(CLOCK);
