import { LevelDefinition } from '@/domain/levels/level-definition';
import { LevelNumber } from '@/domain/levels/level-number';
import { GameId } from '@/domain/shared/game-id';

export interface ILevelRepository {
  /** Levels of a game, sorted by number. */
  findAll(gameId: GameId): Promise<readonly LevelDefinition[]>;
  findByNumber(gameId: GameId, number: LevelNumber): Promise<LevelDefinition | null>;
}
