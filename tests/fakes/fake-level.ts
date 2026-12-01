import { Difficulty } from '@/domain/levels/difficulty';
import { LevelDefinition } from '@/domain/levels/level-definition';
import { GameId } from '@/domain/shared/game-id';

/** A level with no variant data, for tests that only need the common part. */
export const fakeLevel = (gameId: GameId, number: number): LevelDefinition => ({
  id: `${gameId}-${number}`,
  gameId,
  number,
  difficulty: Difficulty.Easy,
});
