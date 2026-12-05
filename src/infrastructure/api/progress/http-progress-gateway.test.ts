import { FakeFetch } from '../../../../tests/fakes/fake-fetch';
import { InMemoryAuthSession } from '../../../../tests/fakes/in-memory-auth-session';
import {
  FixtureStats,
  levelProgress,
  levelRecord,
} from '../../../../tests/fakes/progress-fixtures';
import { LevelState } from '@/domain/progress/level-state';
import { UnexpectedResponseError } from '../api-errors';
import { HttpClient } from '../http-client';
import { HttpProgressGateway } from './http-progress-gateway';
import { LevelProgressMapper } from './level-progress-mapper';
import { LevelStatsCodec } from './stats-codecs';

const BASE_URL = 'https://api.example.com';

const FIT = 'hexa-fit';

const completed = LevelState.Completed;

const fixtureCodec: LevelStatsCodec<FixtureStats> = {
  starsOf: (stats) => stats.stars,
  scoreOf: (stats) => stats.score,
  fromResult: ({ number, state, stars, score }) => new FixtureStats(number, state, stars, score),
};

const gatewayOn = (network: FakeFetch) =>
  new HttpProgressGateway(
    new HttpClient(BASE_URL, new InMemoryAuthSession(), { fetch: network.fetch }),
    new LevelProgressMapper(fixtureCodec),
  );

const merged = {
  gameId: FIT,
  highScore: 0,
  records: [
    { number: 1, stars: 3, bestScore: 900, completed: true },
    { number: 2, stars: 1, bestScore: 120, completed: false },
  ],
};

describe('HttpProgressGateway', () => {
  it('should_put_the_device_progress_to_the_game_progress_endpoint_when_syncing', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, merged);

    // Act
    await gatewayOn(network).sync(levelProgress(FIT, levelRecord(1, 2, 300, completed)));

    // Assert
    expect(network.lastRequest).toMatchObject({
      method: 'PUT',
      url: `${BASE_URL}/games/hexa-fit/progress`,
      body: { highScore: 0, records: [{ number: 1, stars: 2, bestScore: 300, completed: true }] },
    });
  });

  it('should_resolve_to_the_merged_progress_when_the_api_answers', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, merged);

    // Act
    const progress = await gatewayOn(network).sync(levelProgress(FIT));

    // Assert
    expect(progress).toEqual(
      levelProgress(FIT, levelRecord(1, 3, 900, completed), levelRecord(2, 1, 120)),
    );
  });

  it('should_keep_the_synced_game_id_when_the_api_answers_with_another', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, { ...merged, gameId: 'other-game' });

    // Act
    const progress = await gatewayOn(network).sync(levelProgress(FIT));

    // Assert
    expect(progress.gameId).toBe(FIT);
  });

  it('should_encode_the_game_id_when_it_has_reserved_characters', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, merged);

    // Act
    await gatewayOn(network).sync(levelProgress('hexa/fill'));

    // Assert
    expect(network.lastRequest.url).toBe(`${BASE_URL}/games/hexa%2Ffill/progress`);
  });

  it('should_reject_with_unexpected_response_when_a_record_lacks_its_stars', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, {
      highScore: 0,
      records: [{ number: 1, bestScore: 900, completed: true }],
    });

    // Act
    const syncing = gatewayOn(network).sync(levelProgress(FIT));

    // Assert
    await expect(syncing).rejects.toBeInstanceOf(UnexpectedResponseError);
  });
});
