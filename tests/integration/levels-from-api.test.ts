import { HEXA_FIT } from '@/domain/variants/hexa-fit/hexa-fit-id';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';
import { BUNDLED_LEVELS } from '@/infrastructure/levels/bundled-levels';
import { ConfiguredLevelRepository } from '@/infrastructure/levels/configured-level-repository';
import { FitLevelDecoder } from '@/infrastructure/levels/fit-level-decoder';
import { SortLevelDecoder } from '@/infrastructure/levels/sort-level-decoder';
import { LEVELS_TIMEOUT_MS, levelSource } from '@/main/level-source';

import fit01 from '../../assets/levels/hexa-fit/01.json';
import { FakeFetch } from '../fakes/fake-fetch';
import { InMemoryAuthSession } from '../fakes/in-memory-auth-session';

/**
 * FUN-05, SPEC §10: the levels of Hexa Fit and Hexa Sort come from UCAB-hexablock-api through the source the app
 * builds, decoded by the same decoders as the bundled files, and the bundled files take over when the API cannot
 * give them.
 */

const BASE_URL = 'https://api.example.com';

/** A level as GET /games/{gameId}/levels sends it (`LevelDto`). */
const apiLevel = (gameId: string, number: number, data: Record<string, unknown>) => ({
  id: `${gameId}-${number}`,
  gameId,
  number,
  difficulty: 'easy',
  data,
});

const sortLevels = (network?: FakeFetch) =>
  new ConfiguredLevelRepository(
    HEXA_SORT,
    levelSource(
      BUNDLED_LEVELS,
      network && { baseUrl: BASE_URL, session: new InMemoryAuthSession(), fetch: network.fetch },
    ),
    new SortLevelDecoder(),
  );

describe('levels read from the api', () => {
  afterEach(() => jest.useRealTimers());

  it('should_list_the_api_levels_when_the_api_answers', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, [
      apiLevel(HEXA_SORT, 1, { goals: 2, colors: ['red', 'blue'] }),
      apiLevel(HEXA_SORT, 11, { goals: 9, colors: ['red', 'blue', 'green'] }),
    ]);

    // Act
    const levels = await sortLevels(network).findAll(HEXA_SORT);

    // Assert
    expect(levels.map((l) => [l.number, l.goals])).toEqual([
      [1, 2],
      [11, 9],
    ]);
  });

  it('should_decode_a_hexa_fit_level_of_the_api_like_its_bundled_file', async () => {
    // Arrange
    const { id: _id, number: _number, difficulty: _difficulty, ...data } = fit01;
    const network = new FakeFetch().respondWith(200, [
      apiLevel(HEXA_FIT, 1, { ...data, parSeconds: 99 }),
    ]);
    const fitLevels = new ConfiguredLevelRepository(
      HEXA_FIT,
      levelSource(BUNDLED_LEVELS, {
        baseUrl: BASE_URL,
        session: new InMemoryAuthSession(),
        fetch: network.fetch,
      }),
      new FitLevelDecoder(),
    );

    // Act
    const level = await fitLevels.findByNumber(HEXA_FIT, 1);

    // Assert
    expect(level).toEqual(new FitLevelDecoder().decode({ ...fit01, parSeconds: 99 }));
  });

  it.each([
    { name: 'there_is_no_network', network: () => new FakeFetch().failWith() },
    {
      name: 'the_server_fails',
      network: () =>
        new FakeFetch().respondWith(500, { error: { code: 'INTERNAL', message: 'boom' } }),
    },
    { name: 'the_body_is_off_the_contract', network: () => new FakeFetch().respondWith(200, {}) },
    { name: 'the_api_has_no_levels', network: () => new FakeFetch().respondWith(200, []) },
    { name: 'no_api_is_configured', network: () => undefined },
  ])('should_list_the_bundled_levels_when_$name', async ({ network }) => {
    // Act
    const levels = await sortLevels(network()).findAll(HEXA_SORT);

    // Assert
    expect(levels.map((l) => l.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('should_list_the_bundled_levels_when_the_api_does_not_answer_in_time', async () => {
    // Arrange
    jest.useFakeTimers();
    const loading = sortLevels(new FakeFetch().hang()).findAll(HEXA_SORT);

    // Act
    await jest.advanceTimersByTimeAsync(LEVELS_TIMEOUT_MS);

    // Assert
    expect((await loading).length).toBe(10);
  });

  it('should_download_the_levels_once_when_the_level_screen_and_the_match_read_them', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, [
      apiLevel(HEXA_SORT, 1, { goals: 2, colors: ['red'] }),
    ]);
    const repository = sortLevels(network);
    await repository.findAll(HEXA_SORT);

    // Act
    await repository.findByNumber(HEXA_SORT, 1);

    // Assert
    expect(network.requests).toHaveLength(1);
  });
});
