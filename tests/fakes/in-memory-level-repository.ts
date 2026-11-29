import { ILevelRepository } from '@/application/ports/out/level-repository';
import { LevelDefinition } from '@/domain/levels/level-definition';
import { LevelNumber } from '@/domain/levels/level-number';
import { GameId } from '@/domain/shared/game-id';

export class InMemoryLevelRepository implements ILevelRepository {
  constructor(private readonly levels: readonly LevelDefinition[]) {}

  async findAll(gameId: GameId): Promise<readonly LevelDefinition[]> {
    return this.levels
      .filter((level) => level.gameId.equals(gameId))
      .sort((a, b) => a.number.value - b.number.value);
  }

  async findByNumber(gameId: GameId, number: LevelNumber): Promise<LevelDefinition | null> {
    return (await this.findAll(gameId)).find((level) => level.number.equals(number)) ?? null;
  }
}
