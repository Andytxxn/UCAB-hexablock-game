import { IUseCase } from '@/application/ports/in/use-case';
import { GetLevelsInput, GetLevelsUseCase } from '@/application/use-cases/get-levels';
import { LevelDefinition } from '@/domain/levels/level-definition';
import { PreviousLevelCompletedUnlock } from '@/domain/progress/previous-level-completed-unlock';
import { GameId } from '@/domain/shared/game-id';
import { HEXA_FIT } from '@/domain/variants/hexa-fit/hexa-fit-id';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';
import { apiBaseUrl } from '@/infrastructure/api/api-config';
import { BUNDLED_LEVELS } from '@/infrastructure/levels/bundled-levels';
import { ConfiguredLevelRepository } from '@/infrastructure/levels/configured-level-repository';
import { FitLevelDecoder } from '@/infrastructure/levels/fit-level-decoder';
import { SortLevelDecoder } from '@/infrastructure/levels/sort-level-decoder';
import { FitPresenter } from '@/presentation/variants/hexa-fit/fit-presenter';
import { SortPresenter } from '@/presentation/variants/hexa-sort/sort-presenter';
import { LevelList, LevelView } from '@/presentation/viewmodel/level-list';

import { SESSION } from './backend';
import { LevelApi, levelSource } from './level-source';
import { FIT_PROGRESS, SORT_PROGRESS } from './progress-repositories';

/** What the level and match screens need of one level-based game, with no type parameters left. */
export interface GameLevels {
  /** The game's levels with their state and best result, for the level selection. */
  readonly getLevels: IUseCase<GetLevelsInput, readonly LevelView[]>;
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

/** The API, when `EXPO_PUBLIC_API_URL` is set; `apiBaseUrl()` throws otherwise, and the games still need levels. */
function configuredApi(): LevelApi | undefined {
  try {
    return { baseUrl: apiBaseUrl(), session: SESSION };
  } catch {
    return undefined;
  }
}

/** The levels of both games: downloaded from the API, or the bundled files when it cannot give them. */
const LEVEL_SOURCE = levelSource(BUNDLED_LEVELS, configuredApi());

/**
 * Composition root of a level-based game: the list and the lookup read the same typed repository, so the level a
 * match starts on is one of this game's levels. The progress is the game's SQLite repository, shared with saving,
 * and the game's presenter turns each level's record into what the list shows.
 */
const buildHexaFit = (): GameLevels => {
  const levels = new ConfiguredLevelRepository(HEXA_FIT, LEVEL_SOURCE, new FitLevelDecoder());
  return {
    getLevels: new LevelList(
      new GetLevelsUseCase(levels, FIT_PROGRESS, unlock),
      new FitPresenter(),
    ),
    findLevel: (number) => levels.findByNumber(HEXA_FIT, number),
  };
};

const buildHexaSort = (): GameLevels => {
  const levels = new ConfiguredLevelRepository(HEXA_SORT, LEVEL_SOURCE, new SortLevelDecoder());
  return {
    getLevels: new LevelList(
      new GetLevelsUseCase(levels, SORT_PROGRESS, unlock),
      new SortPresenter(),
    ),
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
