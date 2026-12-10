import { GetLevelsUseCase } from '@/application/use-cases/get-levels';
import { SaveProgressUseCase } from '@/application/use-cases/save-progress';
import { GameEventBus } from '@/domain/engine/game-event-bus';
import { HexCoord } from '@/domain/hex/hex-coord';
import { HexDirection } from '@/domain/hex/hex-direction';
import { LevelState } from '@/domain/progress/level-state';
import { PreviousLevelCompletedUnlock } from '@/domain/progress/previous-level-completed-unlock';
import { FitStats } from '@/domain/variants/hexa-fit/fit-stats';
import { HexaFitFactory } from '@/domain/variants/hexa-fit/hexa-fit-factory';
import { HEXA_FIT } from '@/domain/variants/hexa-fit/hexa-fit-id';
import { PlaceFitPieceMove } from '@/domain/variants/hexa-fit/place-fit-piece-move';
import { HexaLinesFactory } from '@/domain/variants/hexa-lines/hexa-lines-factory';
import { HEXA_LINES } from '@/domain/variants/hexa-lines/hexa-lines-id';
import { LinesStats } from '@/domain/variants/hexa-lines/lines-stats';
import { PlacePieceMove } from '@/domain/variants/hexa-lines/place-piece-move';
import { HexaMergeFactory } from '@/domain/variants/hexa-merge/hexa-merge-factory';
import { HEXA_MERGE } from '@/domain/variants/hexa-merge/hexa-merge-id';
import { MergeStats } from '@/domain/variants/hexa-merge/merge-stats';
import { SlideMove } from '@/domain/variants/hexa-merge/slide-move';
import { HexaSortFactory } from '@/domain/variants/hexa-sort/hexa-sort-factory';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';
import { PlaceStackMove } from '@/domain/variants/hexa-sort/place-stack-move';
import { SortStats } from '@/domain/variants/hexa-sort/sort-stats';
import { CorruptProgressError } from '@/infrastructure/persistence/corrupt-progress-error';
import {
  endlessProgressRepository,
  levelProgressRepository,
} from '@/infrastructure/persistence/progress-repositories';
import { progressTable } from '@/infrastructure/persistence/schema';
import { fitStatsSchema } from '@/infrastructure/persistence/variants/fit-stats-schema';
import { linesStatsSchema } from '@/infrastructure/persistence/variants/lines-stats-schema';
import { mergeStatsSchema } from '@/infrastructure/persistence/variants/merge-stats-schema';
import { sortStatsSchema } from '@/infrastructure/persistence/variants/sort-stats-schema';
import { FakeClock } from '@tests/support/doubles/fake-clock';
import { FakeRandom } from '@tests/support/doubles/fake-random';
import { InMemoryLevelRepository } from '@tests/support/doubles/in-memory-level-repository';
import { inMemoryDatabase } from '@tests/support/doubles/in-memory-database';
import { FitLevelMother } from '@tests/support/mothers/fit-level-mother';
import { LevelMother } from '@tests/support/mothers/level-mother';
import { SortLevelMother } from '@tests/support/mothers/sort-level-mother';

/*
 * The device's database is SQLite in memory, built by the app's migrations. "The app is opened again" is a
 * new repository over the same database. Every new piece, tile or stack is the first of its catalogue.
 */
const random = new FakeRandom([0]);
const seeds = { next: () => 7 };
const CENTRE = HexCoord.of(0, 0);

/** Level 1 of `FitLevelMother`, solved in 2 moves and 30 seconds: within both pars. */
const aCompletedHexaFitMatch = () => {
  const factory = new HexaFitFactory(new FakeClock(0, 30_000));
  const match = factory.createMatch(new GameEventBus(), FitLevelMother.twoPiecesInAFigureOfFive());
  match.submitMove(new PlaceFitPieceMove('a', HexCoord.of(0, 0)));
  match.submitMove(new PlaceFitPieceMove('b', HexCoord.of(0, 1)));
  return { factory, match };
};

describe('Progress on the device: saved in SQLite and restored (TST-08, TST-09, FUN-09)', () => {
  it('should_restore_the_best_hexa_lines_match_when_the_app_is_opened_again', async () => {
    // Arrange: a match where one single cell was placed
    const database = await inMemoryDatabase();
    const factory = new HexaLinesFactory(random, seeds);
    const match = factory.createMatch(new GameEventBus());
    match.submitMove(new PlacePieceMove(0, CENTRE));
    await new SaveProgressUseCase(
      factory,
      endlessProgressRepository(async () => database, linesStatsSchema),
    ).execute({ match });

    // Act
    const restored = await endlessProgressRepository(async () => database, linesStatsSchema).load(
      HEXA_LINES,
    );

    // Assert
    expect(restored).toStrictEqual({ gameId: 'hexa-lines', best: new LinesStats(1, 0) });
  });

  it('should_restore_the_best_hexa_merge_match_when_the_app_is_opened_again', async () => {
    // Arrange: a match where the two starting 2 merged into a 4
    const database = await inMemoryDatabase();
    const factory = new HexaMergeFactory(random, seeds);
    const match = factory.createMatch(new GameEventBus());
    match.submitMove(new SlideMove(HexDirection.SouthEast));
    await new SaveProgressUseCase(
      factory,
      endlessProgressRepository(async () => database, mergeStatsSchema),
    ).execute({ match });

    // Act
    const restored = await endlessProgressRepository(async () => database, mergeStatsSchema).load(
      HEXA_MERGE,
    );

    // Assert
    expect(restored).toStrictEqual({ gameId: 'hexa-merge', best: new MergeStats(4) });
  });

  it('should_restore_the_hexa_fit_record_with_stars_moves_and_time_when_the_app_is_opened_again', async () => {
    // Arrange
    const database = await inMemoryDatabase();
    const { factory, match } = aCompletedHexaFitMatch();
    await new SaveProgressUseCase(
      factory,
      levelProgressRepository(async () => database, fitStatsSchema),
    ).execute({ match });

    // Act
    const restored = await levelProgressRepository(async () => database, fitStatsSchema).load(
      HEXA_FIT,
    );

    // Assert: level 1 completed with 3 stars, in 2 moves and 30 seconds, scoring 3624
    expect(restored).toStrictEqual({
      gameId: 'hexa-fit',
      levels: [new FitStats(1, LevelState.Completed, 3, 2, 30, 3624)],
    });
  });

  it('should_restore_the_hexa_sort_record_when_the_app_is_opened_again', async () => {
    // Arrange: a match of level 1 left after placing one stack
    const database = await inMemoryDatabase();
    const factory = new HexaSortFactory(random, seeds);
    const match = factory.createMatch(new GameEventBus(), SortLevelMother.withGoals());
    match.submitMove(new PlaceStackMove(CENTRE));
    await new SaveProgressUseCase(
      factory,
      levelProgressRepository(async () => database, sortStatsSchema),
    ).execute({ match });

    // Act
    const restored = await levelProgressRepository(async () => database, sortStatsSchema).load(
      HEXA_SORT,
    );

    // Assert
    expect(restored).toStrictEqual({
      gameId: 'hexa-sort',
      levels: [new SortStats(1, LevelState.Unlocked, 0)],
    });
  });

  it('should_have_no_progress_when_the_game_was_never_played', async () => {
    // Arrange
    const database = await inMemoryDatabase();

    // Act
    const endless = await endlessProgressRepository(async () => database, linesStatsSchema).load(
      HEXA_LINES,
    );
    const levels = await levelProgressRepository(async () => database, fitStatsSchema).load(
      HEXA_FIT,
    );

    // Assert
    expect({ endless, levels }).toStrictEqual({
      endless: { gameId: 'hexa-lines' },
      levels: { gameId: 'hexa-fit', levels: [] },
    });
  });

  it('should_keep_the_latest_progress_when_the_game_is_saved_twice', async () => {
    // Arrange
    const database = await inMemoryDatabase();
    const repository = endlessProgressRepository(async () => database, linesStatsSchema);
    await repository.save({ gameId: HEXA_LINES, best: new LinesStats(10, 0) });

    // Act
    await repository.save({ gameId: HEXA_LINES, best: new LinesStats(25, 1) });

    // Assert
    expect(await repository.load(HEXA_LINES)).toStrictEqual({
      gameId: 'hexa-lines',
      best: new LinesStats(25, 1),
    });
  });

  it('should_keep_each_game_apart_when_two_games_are_saved', async () => {
    // Arrange
    const database = await inMemoryDatabase();
    const lines = endlessProgressRepository(async () => database, linesStatsSchema);
    const merge = endlessProgressRepository(async () => database, mergeStatsSchema);

    // Act
    await lines.save({ gameId: HEXA_LINES, best: new LinesStats(10, 0) });
    await merge.save({ gameId: HEXA_MERGE, best: new MergeStats(64) });

    // Assert
    expect({
      lines: await lines.load(HEXA_LINES),
      merge: await merge.load(HEXA_MERGE),
    }).toStrictEqual({
      lines: { gameId: 'hexa-lines', best: new LinesStats(10, 0) },
      merge: { gameId: 'hexa-merge', best: new MergeStats(64) },
    });
  });

  it('should_unlock_level_2_when_the_app_is_opened_again_after_completing_level_1', async () => {
    // Arrange
    const database = await inMemoryDatabase();
    const { factory, match } = aCompletedHexaFitMatch();
    await new SaveProgressUseCase(
      factory,
      levelProgressRepository(async () => database, fitStatsSchema),
    ).execute({ match });

    // Act
    const levels = await new GetLevelsUseCase(
      new InMemoryLevelRepository(LevelMother.firstLevelsOf(HEXA_FIT, 3)),
      levelProgressRepository(async () => database, fitStatsSchema),
      new PreviousLevelCompletedUnlock(),
    ).execute({ gameId: HEXA_FIT });

    // Assert
    expect(levels.map(({ level, state }) => [level.number, state])).toEqual([
      [1, 'completed'],
      [2, 'unlocked'],
      [3, 'locked'],
    ]);
  });

  it.each([
    { problem: 'is_not_readable', payload: 'not json' },
    {
      problem: 'misses_a_field',
      payload: JSON.stringify({ gameId: 'hexa-lines', best: { score: 5 } }),
    },
  ])('should_report_corrupt_progress_when_the_stored_data_$problem', async ({ payload }) => {
    // Arrange
    const database = await inMemoryDatabase();
    await database.insert(progressTable).values({ gameId: HEXA_LINES, payload });

    // Act
    const loading = endlessProgressRepository(async () => database, linesStatsSchema).load(
      HEXA_LINES,
    );

    // Assert
    await expect(loading).rejects.toThrow(CorruptProgressError);
  });
});
