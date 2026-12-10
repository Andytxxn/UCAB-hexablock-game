import { HEXA_FIT } from '@/domain/variants/hexa-fit/hexa-fit-id';
import { HEXA_LINES } from '@/domain/variants/hexa-lines/hexa-lines-id';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';
import { HEXA_MERGE } from '@/domain/variants/hexa-merge/hexa-merge-id';
import type { GameOption } from '@/presentation/screens/game-option';
import { TONES } from '@/presentation/theme/game-tones';

/**
 * Games shown in the home selector, in order. A new game is one entry here, with the tones of its colour, plus
 * its name (`games`) and its description (`gameDescriptions`) in each locale.
 * Will be derived from the VariantRegistry once the variant modules exist.
 */
export const GAMES: readonly GameOption[] = [
  { gameId: HEXA_LINES, hasLevels: false, tones: TONES.green },
  { gameId: HEXA_FIT, hasLevels: true, tones: TONES.blue },
  { gameId: HEXA_SORT, hasLevels: true, tones: TONES.pink },
  { gameId: HEXA_MERGE, hasLevels: false, tones: TONES.orange },
];
