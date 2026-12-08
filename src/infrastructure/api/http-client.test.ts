import { z } from 'zod';
import { FakeFetch } from '../../../tests/fakes/fake-fetch';
import { InMemoryAuthSession } from '../../../tests/fakes/in-memory-auth-session';
import { SessionExpiredError } from '@/application/ports/out/auth-errors';
import { NetworkError } from '@/application/ports/out/network-error';
import { ApiError, UnexpectedResponseError } from './api-errors';
import { HttpClient } from './http-client';

const BASE_URL = 'https://api.example.com';

const pong = z.object({ pong: z.boolean() });

const signedIn = async (token: string) => {
  const session = new InMemoryAuthSession();
  await session.save({ userId: 'u-1', username: 'ana', token });
  return session;
};

const clientWith = (network: FakeFetch, session = new InMemoryAuthSession()) =>
  new HttpClient(BASE_URL, session, { fetch: network.fetch });

describe('HttpClient', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('should_resolve_to_the_parsed_body_when_the_api_answers_with_success', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, { pong: true });

    // Act
    const body = await clientWith(network).get('/ping', pong);

    // Assert
    expect(body).toEqual({ pong: true });
  });

  it('should_send_the_request_to_the_path_under_the_base_url_when_getting', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, { pong: true });

    // Act
    await clientWith(network).get('/ping', pong);

    // Assert
    expect(network.lastRequest).toMatchObject({ method: 'GET', url: `${BASE_URL}/ping` });
  });

  it('should_append_the_defined_query_values_when_a_query_is_given', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, { pong: true });

    // Act
    await clientWith(network).get('/ping', pong, { level: 3, name: 'a b', missing: undefined });

    // Assert
    expect(network.lastRequest.url).toBe(`${BASE_URL}/ping?level=3&name=a%20b`);
  });

  it('should_send_the_body_as_json_when_posting', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(201, { pong: true });

    // Act
    await clientWith(network).post('/ping', { ball: 1 }, pong);

    // Assert
    expect(network.lastRequest).toMatchObject({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: { ball: 1 },
    });
  });

  it('should_send_the_body_as_json_when_putting', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, { pong: true });

    // Act
    await clientWith(network).put('/ping', { ball: 2 }, pong);

    // Assert
    expect(network.lastRequest).toMatchObject({ method: 'PUT', body: { ball: 2 } });
  });

  it('should_send_the_session_token_as_bearer_when_the_user_is_signed_in', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, { pong: true });
    const session = await signedIn('jwt-123');

    // Act
    await clientWith(network, session).get('/ping', pong);

    // Assert
    expect(network.lastRequest.headers.Authorization).toBe('Bearer jwt-123');
  });

  it('should_send_no_authorization_when_there_is_no_session', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, { pong: true });

    // Act
    await clientWith(network).get('/ping', pong);

    // Assert
    expect(network.lastRequest.headers).not.toHaveProperty('Authorization');
  });

  it('should_reject_with_the_api_error_code_and_message_when_the_api_answers_with_an_error', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(404, {
      error: { code: 'GAME_NOT_FOUND', message: 'Unknown game hexa-x' },
    });

    // Act
    const request = clientWith(network).get('/ping', pong);

    // Assert
    await expect(request).rejects.toEqual(
      expect.objectContaining({
        status: 404,
        code: 'GAME_NOT_FOUND',
        message: 'Unknown game hexa-x',
      }),
    );
    await expect(request).rejects.toBeInstanceOf(ApiError);
  });

  it('should_reject_with_session_expired_when_the_api_answers_unauthorized', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(401, {
      error: { code: 'UNAUTHORIZED', message: 'jwt expired' },
    });

    // Act
    const request = clientWith(network, await signedIn('old-jwt')).get('/ping', pong);

    // Assert
    await expect(request).rejects.toBeInstanceOf(SessionExpiredError);
  });

  it('should_forget_the_stored_session_when_the_api_answers_unauthorized', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(401, {
      error: { code: 'UNAUTHORIZED', message: 'jwt expired' },
    });
    const session = await signedIn('old-jwt');

    // Act
    await clientWith(network, session)
      .get('/ping', pong)
      .catch(() => undefined);

    // Assert
    expect(await session.current()).toBeNull();
  });

  it('should_keep_the_stored_session_when_a_401_has_another_code', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(401, {
      error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
    });
    const session = await signedIn('valid-jwt');

    // Act
    await clientWith(network, session)
      .post('/auth/login', {}, pong)
      .catch(() => undefined);

    // Assert
    expect(await session.current()).toEqual({ userId: 'u-1', username: 'ana', token: 'valid-jwt' });
  });

  it('should_reject_with_api_error_when_a_401_has_another_code', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(401, {
      error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
    });

    // Act
    const request = clientWith(network).post('/auth/login', {}, pong);

    // Assert
    await expect(request).rejects.toEqual(
      expect.objectContaining({ status: 401, code: 'INVALID_CREDENTIALS' }),
    );
  });

  it('should_reject_with_unexpected_response_when_an_error_body_is_not_the_api_error_shape', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(502, '<html>Bad Gateway</html>');

    // Act
    const request = clientWith(network).get('/ping', pong);

    // Assert
    await expect(request).rejects.toEqual(expect.objectContaining({ status: 502 }));
    await expect(request).rejects.toBeInstanceOf(UnexpectedResponseError);
  });

  it('should_reject_with_unexpected_response_when_a_success_body_is_not_json', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, 'pong');

    // Act
    const request = clientWith(network).get('/ping', pong);

    // Assert
    await expect(request).rejects.toBeInstanceOf(UnexpectedResponseError);
  });

  it('should_reject_with_unexpected_response_when_a_success_body_breaks_the_schema', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, { pong: 'yes' });

    // Act
    const request = clientWith(network).get('/ping', pong);

    // Assert
    await expect(request).rejects.toBeInstanceOf(UnexpectedResponseError);
  });

  it('should_ask_for_json_when_sending_any_request', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, { pong: true });

    // Act
    await clientWith(network).get('/ping', pong);

    // Assert
    expect(network.lastRequest.headers.Accept).toBe('application/json');
  });
  it('should_reject_with_network_error_when_the_network_fails', async () => {
    // Arrange
    const network = new FakeFetch().failWith(new TypeError('Network request failed'));

    // Act
    const request = clientWith(network).get('/ping', pong);

    // Assert
    await expect(request).rejects.toBeInstanceOf(NetworkError);
  });

  it('should_reject_with_network_error_when_the_api_does_not_answer_within_ten_seconds', async () => {
    // Arrange
    jest.useFakeTimers();
    const network = new FakeFetch().hang();
    const outcome = clientWith(network)
      .get('/ping', pong)
      .catch((error: unknown) => error);

    // Act
    await jest.advanceTimersByTimeAsync(10_000);

    // Assert
    await expect(outcome).resolves.toBeInstanceOf(NetworkError);
  });

  it('should_reject_with_network_error_when_the_configured_timeout_passes', async () => {
    // Arrange
    jest.useFakeTimers();
    const network = new FakeFetch().hang();
    const client = new HttpClient(BASE_URL, new InMemoryAuthSession(), {
      fetch: network.fetch,
      timeoutMs: 500,
    });
    const outcome = client.get('/ping', pong).catch((error: unknown) => error);

    // Act
    await jest.advanceTimersByTimeAsync(500);

    // Assert
    await expect(outcome).resolves.toBeInstanceOf(NetworkError);
  });
});
