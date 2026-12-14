import { InvalidLevelError } from '@/domain/levels/invalid-level-error';
import { HEXA_FIT } from '@/domain/variants/hexa-fit/hexa-fit-id';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';
import { BUNDLED_LEVELS, BUNDLED_LEVEL_FILES } from '@/infrastructure/levels/bundled-levels';
import { ConfiguredLevelRepository } from '@/infrastructure/levels/configured-level-repository';
import { FitLevelDecoder } from '@/infrastructure/levels/fit-level-decoder';
import { SortLevelDecoder } from '@/infrastructure/levels/sort-level-decoder';
import { LEVELS_TIMEOUT_MS, levelSource } from '@/main/level-source';
import { FakeFetch } from '@tests/support/doubles/fake-fetch';
import { InMemoryAuthSession } from '@tests/support/doubles/in-memory-auth-session';

/*
 * The level source the app builds (the backend, kept in memory once downloaded, and the bundled files as
 * fallback) over a fake network, read through the level repository and the decoder of each game.
 */
const BASE_URL = 'https://api.example.com';
const TEN_BUNDLED_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/** A level as GET /games/{gameId}/levels sends it. */
const backendLevel = (gameId: string, number: number, data: Record<string, unknown>) => ({
  id: `${gameId}-${number}`,
  gameId,
  number,
  difficulty: 'easy',
  data,
});

/** The app's level source; with no network given, no backend is configured. */
const sourceOn = (network?: FakeFetch) =>
  levelSource(
    BUNDLED_LEVELS,
    network && { baseUrl: BASE_URL, session: new InMemoryAuthSession(), fetch: network.fetch },
  );

const hexaSortLevelsOn = (network?: FakeFetch) =>
  new ConfiguredLevelRepository(HEXA_SORT, sourceOn(network), new SortLevelDecoder());

describe('Levels from the backend, with the bundled files as fallback (FUN-05, SPEC §10)', () => {
  afterEach(() => jest.useRealTimers());

  it('should_list_the_levels_of_the_backend_when_it_answers', async () => {
    // Arrange: a level 11 no bundled file has
    const network = new FakeFetch().respondWith(200, [
      backendLevel(HEXA_SORT, 1, { goals: 2, colors: ['color1', 'color6'] }),
      backendLevel(HEXA_SORT, 11, { goals: 9, colors: ['color1', 'color6', 'color4'] }),
    ]);

    // Act
    const levels = await hexaSortLevelsOn(network).findAll(HEXA_SORT);

    // Assert
    expect(levels.map((level) => [level.number, level.goals])).toEqual([
      [1, 2],
      [11, 9],
    ]);
  });

  it('should_read_a_level_of_the_backend_like_its_bundled_file_when_both_hold_the_same_level', async () => {
    // Arrange: the backend sends the content of the bundled file of level 1 as its game section
    const file = (BUNDLED_LEVEL_FILES.get(HEXA_FIT) ?? [])[0] as Record<string, unknown>;
    const { id: _id, number: _number, difficulty: _difficulty, ...data } = file;
    const network = new FakeFetch().respondWith(200, [backendLevel(HEXA_FIT, 1, data)]);

    // Act
    const level = await new ConfiguredLevelRepository(
      HEXA_FIT,
      sourceOn(network),
      new FitLevelDecoder(),
    ).findByNumber(HEXA_FIT, 1);

    // Assert
    expect(level).toEqual(new FitLevelDecoder().decode(file));
  });

  it.each([
    {
      problem: 'answers_an_error',
      network: () =>
        new FakeFetch().respondWith(500, { error: { code: 'INTERNAL', message: 'boom' } }),
    },
    { problem: 'cannot_be_reached', network: () => new FakeFetch().failWith() },
    {
      problem: 'has_no_levels_for_the_game',
      network: () => new FakeFetch().respondWith(200, []),
    },
    { problem: 'answers_off_the_contract', network: () => new FakeFetch().respondWith(200, {}) },
  ])('should_list_the_bundled_levels_when_the_backend_$problem', async ({ network }) => {
    // Act
    const levels = await hexaSortLevelsOn(network()).findAll(HEXA_SORT);

    // Assert
    expect(levels.map((level) => level.number)).toEqual(TEN_BUNDLED_LEVELS);
  });

  it('should_list_the_bundled_levels_when_the_backend_does_not_answer_within_4_seconds', async () => {
    // Arrange
    jest.useFakeTimers();
    const listing = hexaSortLevelsOn(new FakeFetch().hang()).findAll(HEXA_SORT);

    // Act
    await jest.advanceTimersByTimeAsync(LEVELS_TIMEOUT_MS);

    // Assert
    expect((await listing).map((level) => level.number)).toEqual(TEN_BUNDLED_LEVELS);
  });

  it('should_list_the_bundled_levels_when_no_backend_is_configured', async () => {
    // Arrange
    const levels = hexaSortLevelsOn();

    // Act
    const listed = await levels.findAll(HEXA_SORT);

    // Assert
    expect(listed.map((level) => level.number)).toEqual(TEN_BUNDLED_LEVELS);
  });

  it('should_download_the_levels_once_when_the_level_screen_and_the_match_read_them', async () => {
    // Arrange: the level screen lists the levels
    const network = new FakeFetch().respondWith(200, [
      backendLevel(HEXA_SORT, 1, { goals: 2, colors: ['color1'] }),
    ]);
    const levels = hexaSortLevelsOn(network);
    await levels.findAll(HEXA_SORT);

    // Act: the match looks for its level
    await levels.findByNumber(HEXA_SORT, 1);

    // Assert
    expect(network.requests).toHaveLength(1);
  });

  it('should_ask_the_backend_again_when_the_last_download_failed', async () => {
    // Arrange: offline, the bundled levels were shown
    const network = new FakeFetch().failWith();
    const levels = hexaSortLevelsOn(network);
    await levels.findAll(HEXA_SORT);
    network.respondWith(200, [backendLevel(HEXA_SORT, 11, { goals: 9, colors: ['color1'] })]);

    // Act
    const listed = await levels.findAll(HEXA_SORT);

    // Assert: the only level the backend has now, not the ten bundled ones
    expect(listed.map((level) => level.number)).toEqual([11]);
  });

  it('should_reject_the_levels_when_a_level_of_the_backend_breaks_the_rules_of_a_level', async () => {
    // Arrange: a level with no goals
    const network = new FakeFetch().respondWith(200, [
      backendLevel(HEXA_SORT, 1, { goals: 0, colors: ['color1'] }),
    ]);

    // Act
    const listing = hexaSortLevelsOn(network).findAll(HEXA_SORT);

    // Assert
    await expect(listing).rejects.toThrow(InvalidLevelError);
  });
});
