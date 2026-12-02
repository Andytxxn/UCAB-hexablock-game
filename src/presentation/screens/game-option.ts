import type { GameId } from '@/domain/shared/game-id';

/** One entry of the home screen's game selector. The composition root builds the list. */
export type GameOption = {
  gameId: GameId;
  /** Level-based games open level selection; the others open a match directly. */
  hasLevels: boolean;
};
