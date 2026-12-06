import { HEXA_FIT } from '@/domain/variants/hexa-fit/hexa-fit-id';
import { HEXA_LINES } from '@/domain/variants/hexa-lines/hexa-lines-id';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';
import { HEXA_MERGE } from '@/domain/variants/hexa-merge/hexa-merge-id';
import type { GameOption } from '@/presentation/screens/game-option';

/**
 * Games shown in the home selector, in order. A new game is one entry here plus its name in each locale.
 * Will be derived from the VariantRegistry once the variant modules exist.
 */
export const GAMES: readonly GameOption[] = [
  { gameId: HEXA_LINES, hasLevels: false },
  { gameId: HEXA_FIT, hasLevels: true },
  { gameId: HEXA_SORT, hasLevels: true },
  { gameId: HEXA_MERGE, hasLevels: false },
];
