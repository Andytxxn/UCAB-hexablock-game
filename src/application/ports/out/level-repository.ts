import { LevelDefinition } from '@/domain/levels/level-definition';
import { GameId } from '@/domain/shared/game-id';

/** `TLevel` is the variant's own level (a `SortLevel`), so the level read is the level its factory takes. */
export interface ILevelRepository<TLevel extends LevelDefinition = LevelDefinition> {
  /** Levels of a game, sorted by number. */
  findAll(gameId: GameId): Promise<readonly TLevel[]>;
  findByNumber(gameId: GameId, number: number): Promise<TLevel | null>;
}
