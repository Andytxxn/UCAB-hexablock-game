import { Difficulty } from '@/domain/levels/difficulty';
import { LevelDefinition } from '@/domain/levels/level-definition';
import { GameId } from '@/domain/shared/game-id';

/** Object Mother: levels with only what every game's levels share, for the rules that need no more. */
export class LevelMother {
  static of(gameId: GameId, number: number): LevelDefinition {
    return { id: `${gameId}-${number}`, gameId, number, difficulty: Difficulty.Easy };
  }

  /** Levels 1 to `count` of the game. */
  static firstLevelsOf(gameId: GameId, count: number): LevelDefinition[] {
    return Array.from({ length: count }, (_, i) => LevelMother.of(gameId, i + 1));
  }
}
