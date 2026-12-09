import { ILevelRepository } from '@/application/ports/out/level-repository';
import { InvalidLevelError } from '@/domain/levels/invalid-level-error';
import { LevelDefinition } from '@/domain/levels/level-definition';
import { GameId } from '@/domain/shared/game-id';

import { ILevelDecoder } from './level-decoder';
import { ILevelSource } from './level-source';

/**
 * The levels of one game, read from its configuration files (FUN-05): the source gives the documents in their
 * format, the decoder turns each into the variant's level. A bad file or two levels with one number reject the
 * whole list, so a broken level never reaches the level screen.
 */
export class ConfiguredLevelRepository<
  TLevel extends LevelDefinition,
> implements ILevelRepository<TLevel> {
  constructor(
    private readonly gameId: GameId,
    private readonly source: ILevelSource,
    private readonly decoder: ILevelDecoder<TLevel>,
  ) {}

  async findAll(gameId: GameId): Promise<readonly TLevel[]> {
    if (gameId !== this.gameId) return [];
    const levels = (await this.source.documents(gameId))
      .map((document) => this.decoder.decode(document))
      .sort((a, b) => a.number - b.number);
    levels.forEach((level, i) => {
      if (i > 0 && levels[i - 1].number === level.number) {
        throw new InvalidLevelError(level.id, `another level also has number ${level.number}`);
      }
    });
    return levels;
  }

  async findByNumber(gameId: GameId, number: number): Promise<TLevel | null> {
    return (await this.findAll(gameId)).find((level) => level.number === number) ?? null;
  }
}
