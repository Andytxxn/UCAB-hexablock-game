import { IUseCase } from '@/application/ports/in/use-case';
import {
  GetLevelsInput,
  GetLevelsUseCase,
  LevelWithState,
} from '@/application/use-cases/get-levels';
import { LevelDefinition } from '@/domain/levels/level-definition';
import { LevelProgress } from '@/domain/progress/level-progress';
import { LevelProgressModel } from '@/domain/progress/level-progress-model';
import { PreviousLevelCompletedUnlock } from '@/domain/progress/previous-level-completed-unlock';
import { GameId } from '@/domain/shared/game-id';
import { FitStats } from '@/domain/variants/hexa-fit/fit-stats';
import { HEXA_FIT } from '@/domain/variants/hexa-fit/hexa-fit-id';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';
import { SortStats } from '@/domain/variants/hexa-sort/sort-stats';
import { BUNDLED_LEVELS } from '@/infrastructure/levels/bundled-levels';
import { ConfiguredLevelRepository } from '@/infrastructure/levels/configured-level-repository';
import { FitLevelDecoder } from '@/infrastructure/levels/fit-level-decoder';
import { SortLevelDecoder } from '@/infrastructure/levels/sort-level-decoder';

import { InMemoryProgressRepository } from './in-memory-progress-repository';

/** What the level and match screens need of one level-based game, with no type parameters left. */
export interface GameLevels {
  /** The game's levels with their state, for the level selection. */
  readonly getLevels: IUseCase<GetLevelsInput, readonly LevelWithState[]>;
  /** The level to start a match on, or `null` when the game has no level with that number. */
  findLevel(number: number): Promise<LevelDefinition | null>;
}

/** The level-based games, by id. An id with no entry is a game without levels. */
export class LevelCatalog {
  constructor(private readonly games: ReadonlyMap<GameId, GameLevels>) {}

  getLevels(gameId: GameId): GameLevels['getLevels'] | undefined {
    return this.games.get(gameId)?.getLevels;
  }

  async findLevel(gameId: GameId, number: number): Promise<LevelDefinition | null> {
    return (await this.games.get(gameId)?.findLevel(number)) ?? null;
  }
}

const unlock = new PreviousLevelCompletedUnlock();

/**
 * Composition root of a level-based game: the list and the lookup read the same typed repository, so the level a
 * match starts on is one of this game's levels. The progress repository is provisional (in memory) until SQLite.
 */
const buildHexaFit = (): GameLevels => {
  const levels = new ConfiguredLevelRepository(HEXA_FIT, BUNDLED_LEVELS, new FitLevelDecoder());
  const progress = new InMemoryProgressRepository<LevelProgress<FitStats>>((gameId) =>
    new LevelProgressModel<FitStats>().empty(gameId),
  );
  return {
    getLevels: new GetLevelsUseCase(levels, progress, unlock),
    findLevel: (number) => levels.findByNumber(HEXA_FIT, number),
  };
};

const buildHexaSort = (): GameLevels => {
  const levels = new ConfiguredLevelRepository(HEXA_SORT, BUNDLED_LEVELS, new SortLevelDecoder());
  const progress = new InMemoryProgressRepository<LevelProgress<SortStats>>((gameId) =>
    new LevelProgressModel<SortStats>().empty(gameId),
  );
  return {
    getLevels: new GetLevelsUseCase(levels, progress, unlock),
    findLevel: (number) => levels.findByNumber(HEXA_SORT, number),
  };
};

/** A new level-based game is one entry here. */
export const LEVELS = new LevelCatalog(
  new Map([
    [HEXA_FIT, buildHexaFit()],
    [HEXA_SORT, buildHexaSort()],
  ]),
);
