import { Difficulty } from '@/domain/levels/difficulty';
import { LevelDefinition } from '@/domain/levels/level-definition';
import { LevelId } from '@/domain/levels/level-id';
import { LevelNumber } from '@/domain/levels/level-number';
import { GameId } from '@/domain/shared/game-id';

/** A level with no variant data, for tests that only need the common part. */
export class FakeLevel extends LevelDefinition {
  constructor(gameId: GameId, number: number) {
    super({
      id: LevelId.of(`${gameId.value}-${number}`),
      gameId,
      number: LevelNumber.of(number),
      difficulty: Difficulty.easy,
    });
  }
}
