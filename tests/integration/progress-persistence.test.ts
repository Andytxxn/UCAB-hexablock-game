import { SaveProgressUseCase } from '@/application/use-cases/save-progress';
import { GameEventBus } from '@/domain/engine/game-event-bus';
import { LevelDefinition } from '@/domain/levels/level-definition';
import { GameId } from '@/domain/shared/game-id';
import { HexaFitFactory } from '@/domain/variants/hexa-fit/hexa-fit-factory';
import { HEXA_FIT } from '@/domain/variants/hexa-fit/hexa-fit-id';
import { HexaLinesFactory } from '@/domain/variants/hexa-lines/hexa-lines-factory';
import { HexaMergeFactory } from '@/domain/variants/hexa-merge/hexa-merge-factory';
import { HexaSortFactory } from '@/domain/variants/hexa-sort/hexa-sort-factory';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';
import { BUNDLED_LEVELS } from '@/infrastructure/levels/bundled-levels';
import { ConfiguredLevelRepository } from '@/infrastructure/levels/configured-level-repository';
import { FitLevelDecoder } from '@/infrastructure/levels/fit-level-decoder';
import { ILevelDecoder } from '@/infrastructure/levels/level-decoder';
import { SortLevelDecoder } from '@/infrastructure/levels/sort-level-decoder';
import {
  endlessProgressRepository,
  levelProgressRepository,
} from '@/infrastructure/persistence/progress-repositories';
import { fitStatsSchema } from '@/infrastructure/persistence/variants/fit-stats-schema';
import { linesStatsSchema } from '@/infrastructure/persistence/variants/lines-stats-schema';
import { mergeStatsSchema } from '@/infrastructure/persistence/variants/merge-stats-schema';
import { sortStatsSchema } from '@/infrastructure/persistence/variants/sort-stats-schema';

import { FakeClock } from '../fakes/fake-clock';
import { FakeRandom } from '../fakes/fake-random';
import { inMemoryDatabase } from '../support/in-memory-database';

/**
 * TST-08 / TST-09: a finished match of each variant is saved by the generic use case into SQLite (in memory, built
 * by the app's migrations) and read back by a new repository over the same database, as after reopening the app.
 */

const random = new FakeRandom([0]);
const seeds = { next: () => 7 };

/** Level 1 of a game, from the level files the app bundles. */
const firstLevel = async <TLevel extends LevelDefinition>(
  gameId: GameId,
  decoder: ILevelDecoder<TLevel>,
): Promise<TLevel> => {
  const level = await new ConfiguredLevelRepository(gameId, BUNDLED_LEVELS, decoder).findByNumber(
    gameId,
    1,
  );
  if (!level) throw new Error(`${gameId} has no level 1`);
  return level;
};

describe('progress saved on the device and restored', () => {
  it('should_restore_the_best_hexa_lines_match_when_the_app_is_opened_again', async () => {
    // Arrange
    const database = await inMemoryDatabase();
    const factory = new HexaLinesFactory(random, seeds);
    const save = new SaveProgressUseCase(
      factory,
      endlessProgressRepository(async () => database, linesStatsSchema),
    );
    const saved = await save.execute({ match: factory.createMatch(new GameEventBus()) });

    // Act
    const restored = await endlessProgressRepository(async () => database, linesStatsSchema).load(
      factory.gameId,
    );

    // Assert
    expect(restored).toStrictEqual({ gameId: factory.gameId, best: saved });
  });

  it('should_restore_the_best_hexa_merge_match_when_the_app_is_opened_again', async () => {
    // Arrange
    const database = await inMemoryDatabase();
    const factory = new HexaMergeFactory(random, seeds);
    const save = new SaveProgressUseCase(
      factory,
      endlessProgressRepository(async () => database, mergeStatsSchema),
    );
    const saved = await save.execute({ match: factory.createMatch(new GameEventBus()) });

    // Act
    const restored = await endlessProgressRepository(async () => database, mergeStatsSchema).load(
      factory.gameId,
    );

    // Assert
    expect(restored).toStrictEqual({ gameId: factory.gameId, best: saved });
  });

  it('should_restore_the_hexa_fit_record_with_moves_and_seconds_when_the_app_is_opened_again', async () => {
    // Arrange
    const database = await inMemoryDatabase();
    const factory = new HexaFitFactory(new FakeClock(1_000, 46_000));
    const level = await firstLevel(HEXA_FIT, new FitLevelDecoder());
    const save = new SaveProgressUseCase(
      factory,
      levelProgressRepository(async () => database, fitStatsSchema),
    );
    const saved = await save.execute({ match: factory.createMatch(new GameEventBus(), level) });

    // Act
    const restored = await levelProgressRepository(async () => database, fitStatsSchema).load(
      HEXA_FIT,
    );

    // Assert
    expect(restored).toStrictEqual({ gameId: HEXA_FIT, levels: [saved] });
  });

  it('should_restore_the_hexa_sort_record_when_the_app_is_opened_again', async () => {
    // Arrange
    const database = await inMemoryDatabase();
    const factory = new HexaSortFactory(random, seeds);
    const level = await firstLevel(HEXA_SORT, new SortLevelDecoder());
    const save = new SaveProgressUseCase(
      factory,
      levelProgressRepository(async () => database, sortStatsSchema),
    );
    const saved = await save.execute({ match: factory.createMatch(new GameEventBus(), level) });

    // Act
    const restored = await levelProgressRepository(async () => database, sortStatsSchema).load(
      HEXA_SORT,
    );

    // Assert
    expect(restored).toStrictEqual({ gameId: HEXA_SORT, levels: [saved] });
  });
});
