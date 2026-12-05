import { FakeFetch } from '../../../tests/fakes/fake-fetch';
import { InMemoryAuthSession } from '../../../tests/fakes/in-memory-auth-session';
import { UnexpectedResponseError } from './api-errors';
import { HttpClient } from './http-client';
import { HttpLeaderboardGateway } from './http-leaderboard-gateway';

const BASE_URL = 'https://api.example.com';

const TOP = [
  { rank: 1, username: 'ana', score: 1500 },
  { rank: 2, username: 'luis', score: 900 },
];

const gatewayOn = (network: FakeFetch) =>
  new HttpLeaderboardGateway(
    new HttpClient(BASE_URL, new InMemoryAuthSession(), { fetch: network.fetch }),
  );

describe('HttpLeaderboardGateway', () => {
  it('should_resolve_to_the_ranked_entries_when_the_api_answers', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, TOP);

    // Act
    const entries = await gatewayOn(network).getTop('hexa-lines', { limit: 10 });

    // Assert
    expect(entries).toEqual(TOP);
  });

  it('should_ask_for_the_game_wide_ranking_when_no_level_is_given', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, []);

    // Act
    await gatewayOn(network).getTop('hexa-lines', { limit: 10 });

    // Assert
    expect(network.lastRequest).toMatchObject({
      method: 'GET',
      url: `${BASE_URL}/games/hexa-lines/leaderboard?limit=10`,
    });
  });

  it('should_ask_for_the_ranking_of_the_level_when_a_level_is_given', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, []);

    // Act
    await gatewayOn(network).getTop('hexa-fit', { level: 3, limit: 5 });

    // Assert
    expect(network.lastRequest.url).toBe(`${BASE_URL}/games/hexa-fit/leaderboard?level=3&limit=5`);
  });

  it('should_encode_the_game_id_when_it_has_reserved_characters', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, []);

    // Act
    await gatewayOn(network).getTop('hexa/fill', { limit: 5 });

    // Assert
    expect(network.lastRequest.url).toBe(`${BASE_URL}/games/hexa%2Ffill/leaderboard?limit=5`);
  });

  it('should_reject_with_unexpected_response_when_an_entry_lacks_its_score', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, [{ rank: 1, username: 'ana' }]);

    // Act
    const loading = gatewayOn(network).getTop('hexa-lines', { limit: 10 });

    // Assert
    await expect(loading).rejects.toBeInstanceOf(UnexpectedResponseError);
  });
});
