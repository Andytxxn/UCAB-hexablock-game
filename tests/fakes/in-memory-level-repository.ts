import { ILevelRepository } from '@/application/ports/out/level-repository';
import { LevelDefinition } from '@/domain/levels/level-definition';
import { GameId } from '@/domain/shared/game-id';

export class InMemoryLevelRepository implements ILevelRepository {
  constructor(private readonly levels: readonly LevelDefinition[]) {}

  async findAll(gameId: GameId): Promise<readonly LevelDefinition[]> {
    return this.levels
      .filter((level) => level.gameId.equals(gameId))
      .sort((a, b) => a.number - b.number);
  }

  async findByNumber(gameId: GameId, number: number): Promise<LevelDefinition | null> {
    return (await this.findAll(gameId)).find((level) => level.number === number) ?? null;
  }
}
