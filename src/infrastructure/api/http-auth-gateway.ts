import {
  AccountAlreadyExistsError,
  InvalidAccountDataError,
  InvalidCredentialsError,
} from '@/application/ports/out/auth-errors';
import {
  AuthSession,
  IAuthGateway,
  LoginInput,
  RegisterInput,
} from '@/application/ports/out/auth-gateway';
import { ApiError } from './api-errors';
import { authSessionSchema } from './api-schemas';
import { HttpClient } from './http-client';

/** Accounts on UCAB-hexablock-api. Turns the error codes the app reacts to into the port's errors. */
export class HttpAuthGateway implements IAuthGateway {
  constructor(private readonly http: HttpClient) {}

  async register({ username, email, password }: RegisterInput): Promise<AuthSession> {
    try {
      return await this.http.post(
        '/auth/register',
        { username, email, password },
        authSessionSchema,
      );
    } catch (error) {
      throw registerError(error);
    }
  }

  async login({ email, password }: LoginInput): Promise<AuthSession> {
    try {
      return await this.http.post('/auth/login', { email, password }, authSessionSchema);
    } catch (error) {
      throw loginError(error);
    }
  }
}

function registerError(error: unknown): unknown {
  if (!(error instanceof ApiError)) return error;
  if (error.status === 409 && (error.code === 'EMAIL_TAKEN' || error.code === 'USERNAME_TAKEN')) {
    return new AccountAlreadyExistsError();
  }
  if (error.status === 400 && error.code === 'VALIDATION_ERROR') {
    return new InvalidAccountDataError(error.message);
  }
  return error;
}

function loginError(error: unknown): unknown {
  if (error instanceof ApiError && error.status === 401 && error.code === 'INVALID_CREDENTIALS') {
    return new InvalidCredentialsError();
  }
  return error;
}
