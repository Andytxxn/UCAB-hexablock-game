import { GameEventBus } from '@/domain/engine/game-event-bus';
import { InvalidLevelError } from '@/domain/levels/invalid-level-error';
import { LevelDefinition } from '@/domain/levels/level-definition';
import { FitLevel } from '@/domain/variants/hexa-fit/fit-level';
import { HexaFitFactory } from '@/domain/variants/hexa-fit/hexa-fit-factory';
import { HEXA_FIT } from '@/domain/variants/hexa-fit/hexa-fit-id';
import { HEXA_LINES } from '@/domain/variants/hexa-lines/hexa-lines-id';
import { HexaSortFactory } from '@/domain/variants/hexa-sort/hexa-sort-factory';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';
import { SortLevel } from '@/domain/variants/hexa-sort/sort-level';
import { BundledLevelSource } from '@/infrastructure/levels/bundled-level-source';
import { BUNDLED_LEVELS, BUNDLED_LEVEL_FILES } from '@/infrastructure/levels/bundled-levels';
import { ConfiguredLevelRepository } from '@/infrastructure/levels/configured-level-repository';
import { FitLevelDecoder } from '@/infrastructure/levels/fit-level-decoder';
import { ILevelDecoder } from '@/infrastructure/levels/level-decoder';
import { SortLevelDecoder } from '@/infrastructure/levels/sort-level-decoder';
import { FakeClock } from '@tests/support/doubles/fake-clock';
import { FakeRandom } from '@tests/support/doubles/fake-random';
import { FitSolver } from '@tests/support/doubles/fit-solver';

/*
 * The level files of assets/levels/, the ones the app falls back to, read as the app reads them: through
 * the level repository of each game and its decoder.
 */
const hexaFitLevels = (): Promise<readonly FitLevel[]> =>
  new ConfiguredLevelRepository(HEXA_FIT, BUNDLED_LEVELS, new FitLevelDecoder()).findAll(HEXA_FIT);

const hexaSortLevels = (): Promise<readonly SortLevel[]> =>
  new ConfiguredLevelRepository(HEXA_SORT, BUNDLED_LEVELS, new SortLevelDecoder()).findAll(
    HEXA_SORT,
  );

/** The level files of a game, as plain documents. */
const filesOf = (gameId: string) => (BUNDLED_LEVEL_FILES.get(gameId) ?? []) as readonly object[];

/** The level repository of a game over these files only. */
const levelsIn = (gameId: string, files: readonly object[]) => {
  const decoder: ILevelDecoder<LevelDefinition> =
    gameId === HEXA_FIT ? new FitLevelDecoder() : new SortLevelDecoder();
  return new ConfiguredLevelRepository(
    gameId,
    new BundledLevelSource(new Map([[gameId, files]])),
    decoder,
  );
};

/** 1, 2, … n. */
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

/** Whether no value is smaller than the one before it. */
const neverShrinks = (values: readonly number[]) =>
  values.every((value, i) => i === 0 || value >= values[i - 1]);

describe('Bundled levels: the level files the app ships (FIT-01, FIT-07, SRT-07, FUN-05)', () => {
  it('should_load_at_least_15_hexa_fit_levels_when_the_level_files_are_read', async () => {
    // Act
    const numbers = (await hexaFitLevels()).map((level) => level.number);

    // Assert: numbered from 1 with no gap
    expect(numbers.length).toBeGreaterThanOrEqual(15);
    expect(numbers).toEqual(upTo(numbers.length));
  });

  it('should_load_at_least_10_hexa_sort_levels_when_the_level_files_are_read', async () => {
    // Act
    const numbers = (await hexaSortLevels()).map((level) => level.number);

    // Assert: numbered from 1 with no gap
    expect(numbers.length).toBeGreaterThanOrEqual(10);
    expect(numbers).toEqual(upTo(numbers.length));
  });

  it('should_identify_each_level_as_the_backend_does_when_the_level_files_are_read', async () => {
    // Act
    const levels = [...(await hexaFitLevels()), ...(await hexaSortLevels())];

    // Assert: the backend names a level `{gameId}-{number}`, with no zero padding (`hexa-fit-1`)
    expect(levels.map((level) => level.id)).toEqual(
      levels.map((level) => `${level.gameId}-${level.number}`),
    );
  });

  it('should_list_the_levels_by_number_when_the_files_come_in_any_order', async () => {
    // Arrange
    const backwards = [...filesOf(HEXA_SORT)].reverse();

    // Act
    const levels = await levelsIn(HEXA_SORT, backwards).findAll(HEXA_SORT);

    // Assert
    expect(levels.map((level) => level.number)).toEqual(upTo(backwards.length));
  });

  it('should_list_no_levels_when_the_game_has_no_level_files', async () => {
    // Arrange
    const levels = new ConfiguredLevelRepository(
      HEXA_LINES,
      BUNDLED_LEVELS,
      new SortLevelDecoder(),
    );

    // Act
    const listed = await levels.findAll(HEXA_LINES);

    // Assert
    expect(listed).toEqual([]);
  });

  it('should_list_no_levels_when_the_levels_of_a_game_are_asked_for_another_game', async () => {
    // Arrange
    const hexaSort = new ConfiguredLevelRepository(
      HEXA_SORT,
      BUNDLED_LEVELS,
      new SortLevelDecoder(),
    );

    // Act
    const listed = await hexaSort.findAll(HEXA_FIT);

    // Assert
    expect(listed).toEqual([]);
  });

  it('should_find_no_level_when_the_number_asked_has_no_level_file', async () => {
    // Arrange
    const hexaSort = new ConfiguredLevelRepository(
      HEXA_SORT,
      BUNDLED_LEVELS,
      new SortLevelDecoder(),
    );

    // Act
    const found = {
      first: await hexaSort.findByNumber(HEXA_SORT, 1),
      missing: await hexaSort.findByNumber(HEXA_SORT, 99),
    };

    // Assert
    expect({ first: found.first?.id, missing: found.missing }).toEqual({
      first: 'hexa-sort-1',
      missing: null,
    });
  });

  it('should_have_a_solution_when_any_hexa_fit_level_is_checked', async () => {
    // Arrange
    const solver = new FitSolver();

    // Act
    const withoutSolution = (await hexaFitLevels()).filter((level) => !solver.solves(level));

    // Assert
    expect(withoutSolution.map((level) => level.id)).toEqual([]);
  });

  it('should_grow_in_figure_size_when_the_hexa_fit_level_number_grows', async () => {
    // Act
    const figureSizes = (await hexaFitLevels()).map((level) => level.figure.length);

    // Assert
    expect(neverShrinks(figureSizes)).toBe(true);
  });

  it('should_grow_in_colours_and_goals_when_the_hexa_sort_level_number_grows', async () => {
    // Act
    const levels = await hexaSortLevels();

    // Assert
    expect({
      colours: neverShrinks(levels.map((level) => level.colors.length)),
      goals: neverShrinks(levels.map((level) => level.goals)),
    }).toEqual({ colours: true, goals: true });
  });

  it('should_start_a_match_when_any_bundled_level_is_chosen', async () => {
    // Arrange
    const hexaFit = new HexaFitFactory(new FakeClock(0));
    const hexaSort = new HexaSortFactory(new FakeRandom([0]), { next: () => 1 });
    const fitLevels = await hexaFitLevels();
    const sortLevels = await hexaSortLevels();

    // Act
    const matches = [
      ...fitLevels.map((level) => hexaFit.createMatch(new GameEventBus(), level)),
      ...sortLevels.map((level) => hexaSort.createMatch(new GameEventBus(), level)),
    ];

    // Assert
    expect(matches).toHaveLength(fitLevels.length + sortLevels.length);
  });

  it.each([
    {
      name: 'should_reject_the_level_file_when_hexa_fit_data_breaks_the_rules_of_a_level',
      gameId: HEXA_FIT,
      // A par with no time
      broken: () => ({ ...filesOf(HEXA_FIT)[0], parSeconds: 0 }),
    },
    {
      name: 'should_reject_the_level_file_when_hexa_sort_data_breaks_the_rules_of_a_level',
      gameId: HEXA_SORT,
      // A level with no goals
      broken: () => ({ ...filesOf(HEXA_SORT)[0], goals: 0 }),
    },
  ])('$name', async ({ gameId, broken }) => {
    // Arrange
    const levels = levelsIn(gameId, [broken()]);

    // Act
    const listing = levels.findAll(gameId);

    // Assert
    await expect(listing).rejects.toThrow(InvalidLevelError);
  });

  it.each([
    {
      problem: 'has_a_field_of_the_wrong_kind',
      file: () => ({ ...filesOf(HEXA_SORT)[0], goals: 'many' }),
    },
    { problem: 'is_not_a_level_at_all', file: () => ['nonsense'] },
  ])('should_reject_the_level_file_when_it_$problem', async ({ file }) => {
    // Arrange
    const levels = levelsIn(HEXA_SORT, [file()]);

    // Act
    const listing = levels.findAll(HEXA_SORT);

    // Assert
    await expect(listing).rejects.toThrow(InvalidLevelError);
  });

  it('should_reject_the_level_files_when_two_of_them_have_the_same_number', async () => {
    // Arrange
    const [first, second] = filesOf(HEXA_SORT);
    const levels = levelsIn(HEXA_SORT, [first, { ...second, number: 1 }]);

    // Act
    const listing = levels.findAll(HEXA_SORT);

    // Assert
    await expect(listing).rejects.toThrow(InvalidLevelError);
  });
});
