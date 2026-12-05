import { ILevelRepository } from '@/application/ports/out/level-repository';
import { LevelDefinition } from '@/domain/levels/level-definition';
import { GameId } from '@/domain/shared/game-id';

export class InMemoryLevelRepository<
  TLevel extends LevelDefinition = LevelDefinition,
> implements ILevelRepository<TLevel> {
  constructor(private readonly levels: readonly TLevel[]) {}

  async findAll(gameId: GameId): Promise<readonly TLevel[]> {
    return this.levels
      .filter((level) => level.gameId === gameId)
      .sort((a, b) => a.number - b.number);
  }

  async findByNumber(gameId: GameId, number: number): Promise<TLevel | null> {
    return (await this.findAll(gameId)).find((level) => level.number === number) ?? null;
  }
}
