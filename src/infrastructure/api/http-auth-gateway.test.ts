import { FakeFetch } from '../../../tests/fakes/fake-fetch';
import { InMemoryAuthSession } from '../../../tests/fakes/in-memory-auth-session';
import {
  AccountAlreadyExistsError,
  InvalidAccountDataError,
  InvalidCredentialsError,
} from '@/application/ports/out/auth-errors';
import { ApiError } from './api-errors';
import { HttpAuthGateway } from './http-auth-gateway';
import { HttpClient } from './http-client';

const BASE_URL = 'https://api.example.com';

const ANA = { username: 'ana', email: 'ana@example.com', password: 'correct horse battery' };

const SESSION = { userId: '00da355f-cdf4-4e80-a3c9-d18bb1b8dbe5', username: 'ana', token: 'jwt' };

const apiError = (code: string, message = 'rejected') => ({ error: { code, message } });

const gatewayOn = (network: FakeFetch) =>
  new HttpAuthGateway(
    new HttpClient(BASE_URL, new InMemoryAuthSession(), { fetch: network.fetch }),
  );

describe('HttpAuthGateway', () => {
  it('should_resolve_to_the_new_session_when_the_account_is_created', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(201, SESSION);

    // Act
    const session = await gatewayOn(network).register(ANA);

    // Assert
    expect(session).toEqual(SESSION);
  });

  it('should_post_the_account_to_the_register_endpoint_when_registering', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(201, SESSION);

    // Act
    await gatewayOn(network).register(ANA);

    // Assert
    expect(network.lastRequest).toMatchObject({
      method: 'POST',
      url: `${BASE_URL}/auth/register`,
      body: ANA,
    });
  });

  it.each(['EMAIL_TAKEN', 'USERNAME_TAKEN'])(
    'should_reject_with_account_already_exists_when_the_api_answers_%s',
    async (code) => {
      // Arrange
      const network = new FakeFetch().respondWith(409, apiError(code));

      // Act
      const registering = gatewayOn(network).register(ANA);

      // Assert
      await expect(registering).rejects.toBeInstanceOf(AccountAlreadyExistsError);
    },
  );

  it('should_reject_with_invalid_account_data_and_the_api_message_when_a_field_breaks_its_rules', async () => {
    // Arrange
    const message = 'password must be 8 to 128 characters long';
    const network = new FakeFetch().respondWith(400, apiError('VALIDATION_ERROR', message));

    // Act
    const registering = gatewayOn(network).register({ ...ANA, password: 'short' });

    // Assert
    await expect(registering).rejects.toBeInstanceOf(InvalidAccountDataError);
    await expect(registering).rejects.toHaveProperty('message', message);
  });

  it('should_reject_with_the_api_error_when_registering_fails_for_another_reason', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(500, apiError('INTERNAL_ERROR'));

    // Act
    const registering = gatewayOn(network).register(ANA);

    // Assert
    await expect(registering).rejects.toBeInstanceOf(ApiError);
  });

  it('should_resolve_to_the_session_when_the_credentials_are_right', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, SESSION);

    // Act
    const session = await gatewayOn(network).login({ email: ANA.email, password: ANA.password });

    // Assert
    expect(session).toEqual(SESSION);
  });

  it('should_post_the_credentials_to_the_login_endpoint_when_logging_in', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, SESSION);
    const credentials = { email: ANA.email, password: ANA.password };

    // Act
    await gatewayOn(network).login(credentials);

    // Assert
    expect(network.lastRequest).toMatchObject({
      method: 'POST',
      url: `${BASE_URL}/auth/login`,
      body: credentials,
    });
  });

  it('should_reject_with_invalid_credentials_when_the_api_answers_invalid_credentials', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(401, apiError('INVALID_CREDENTIALS'));

    // Act
    const loggingIn = gatewayOn(network).login({ email: ANA.email, password: 'wrong' });

    // Assert
    await expect(loggingIn).rejects.toBeInstanceOf(InvalidCredentialsError);
  });

  it('should_reject_with_the_api_error_when_logging_in_fails_for_another_reason', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(400, apiError('VALIDATION_ERROR'));

    // Act
    const loggingIn = gatewayOn(network).login({ email: 'not-an-email', password: 'x' });

    // Assert
    await expect(loggingIn).rejects.toBeInstanceOf(ApiError);
  });
});
