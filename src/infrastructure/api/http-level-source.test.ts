import { NetworkError } from '@/application/ports/out/network-error';

import { FakeFetch } from '../../../tests/fakes/fake-fetch';
import { InMemoryAuthSession } from '../../../tests/fakes/in-memory-auth-session';
import { ApiError, UnexpectedResponseError } from './api-errors';
import { HttpClient } from './http-client';
import { HttpLevelSource } from './http-level-source';

const BASE_URL = 'https://api.example.com';

/** A Hexa Sort level as GET /games/hexa-sort/levels sends it (`LevelDto`). */
const apiLevel = (number: number) => ({
  id: `hexa-sort-${number}`,
  gameId: 'hexa-sort',
  number,
  difficulty: 'easy',
  data: { goals: 2, colors: ['red', 'blue'] },
});

const sourceOn = (network: FakeFetch) =>
  new HttpLevelSource(
    new HttpClient(BASE_URL, new InMemoryAuthSession(), { fetch: network.fetch }),
  );

describe('HttpLevelSource', () => {
  it('should_ask_for_the_levels_of_the_game_when_reading_its_documents', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, []);

    // Act
    await sourceOn(network).documents('hexa-sort');

    // Assert
    expect(network.lastRequest).toMatchObject({
      method: 'GET',
      url: `${BASE_URL}/games/hexa-sort/levels`,
    });
  });

  it('should_encode_the_game_id_when_it_has_reserved_characters', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, []);

    // Act
    await sourceOn(network).documents('hexa/fill');

    // Assert
    expect(network.lastRequest.url).toBe(`${BASE_URL}/games/hexa%2Ffill/levels`);
  });

  it('should_give_each_level_as_the_document_of_a_level_file_when_the_api_answers', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, [apiLevel(1), apiLevel(2)]);

    // Act
    const documents = await sourceOn(network).documents('hexa-sort');

    // Assert
    expect(documents).toEqual([
      { id: 'hexa-sort-1', number: 1, difficulty: 'easy', goals: 2, colors: ['red', 'blue'] },
      { id: 'hexa-sort-2', number: 2, difficulty: 'easy', goals: 2, colors: ['red', 'blue'] },
    ]);
  });

  it('should_keep_the_common_fields_when_the_game_section_repeats_them', async () => {
    // Arrange
    const level = { ...apiLevel(1), data: { id: 'other', number: 7, goals: 2 } };
    const network = new FakeFetch().respondWith(200, [level]);

    // Act
    const [document] = await sourceOn(network).documents('hexa-sort');

    // Assert
    expect(document).toMatchObject({ id: 'hexa-sort-1', number: 1 });
  });

  it('should_reject_with_unexpected_response_when_a_level_lacks_its_game_section', async () => {
    // Arrange
    const { data: _data, ...withoutData } = apiLevel(1);
    const network = new FakeFetch().respondWith(200, [withoutData]);

    // Act
    const reading = sourceOn(network).documents('hexa-sort');

    // Assert
    await expect(reading).rejects.toBeInstanceOf(UnexpectedResponseError);
  });

  it('should_reject_with_an_api_error_when_the_server_fails', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(503, {
      error: { code: 'SERVICE_UNAVAILABLE', message: 'down' },
    });

    // Act
    const reading = sourceOn(network).documents('hexa-sort');

    // Assert
    await expect(reading).rejects.toBeInstanceOf(ApiError);
  });

  it('should_reject_with_a_network_error_when_there_is_no_connection', async () => {
    // Arrange
    const network = new FakeFetch().failWith();

    // Act
    const reading = sourceOn(network).documents('hexa-sort');

    // Assert
    await expect(reading).rejects.toBeInstanceOf(NetworkError);
  });
});
