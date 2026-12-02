import type { GameOption } from '@/presentation/screens/game-option';

/**
 * Games shown in the home selector, in order. A new game is one entry here plus its name in each locale.
 * Will be derived from the VariantRegistry once the variant modules exist.
 */
export const GAMES: readonly GameOption[] = [
  { gameId: 'hexa-lines', hasLevels: false },
  { gameId: 'hexa-fit', hasLevels: true },
  { gameId: 'hexa-sort', hasLevels: true },
  { gameId: 'hexa-merge', hasLevels: false },
];
