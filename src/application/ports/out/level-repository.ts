import { LevelDefinition } from '@/domain/levels/level-definition';
import { GameId } from '@/domain/progress/game-id';

export interface ILevelRepository {
  /** Levels of a game, sorted by number. */
  findAll(gameId: GameId): Promise<readonly LevelDefinition[]>;
  findByNumber(gameId: GameId, number: number): Promise<LevelDefinition | null>;
}
