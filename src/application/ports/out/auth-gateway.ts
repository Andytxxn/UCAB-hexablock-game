export interface RegisterInput {
  readonly username: string;
  readonly email: string;
  readonly password: string;
}

export interface LoginInput {
  readonly email: string;
  readonly password: string;
}

export interface AuthSession {
  readonly userId: string;
  readonly username: string;
  readonly token: string;
}

/**
 * Accounts on the backend: POST /auth/register and POST /auth/login.
 *
 * `register` rejects with `AccountAlreadyExistsError` when the email or username is taken and with
 * `InvalidAccountDataError` when a field breaks its rules; `login`
 * rejects with `InvalidCredentialsError` when the email or password is wrong (see `./auth-errors`).
 */
export interface IAuthGateway {
  register(input: RegisterInput): Promise<AuthSession>;
  login(input: LoginInput): Promise<AuthSession>;
}
