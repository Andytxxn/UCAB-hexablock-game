import {
  AuthSession,
  IAuthGateway,
  LoginInput,
  RegisterInput,
} from '@/application/ports/out/auth-gateway';
import {
  AccountAlreadyExistsError,
  InvalidCredentialsError,
} from '@/application/ports/out/auth-errors';

/** Backend accounts kept in memory: rejects wrong credentials and a taken email or username. */
export class FakeAuthGateway implements IAuthGateway {
  private readonly accounts: RegisterInput[];

  constructor(...accounts: RegisterInput[]) {
    this.accounts = [...accounts];
  }

  async register(input: RegisterInput): Promise<AuthSession> {
    if (this.accounts.some((a) => a.email === input.email || a.username === input.username)) {
      throw new AccountAlreadyExistsError();
    }
    this.accounts.push(input);
    return sessionOf(input);
  }

  async login(input: LoginInput): Promise<AuthSession> {
    const account = this.accounts.find(
      (a) => a.email === input.email && a.password === input.password,
    );
    if (!account) {
      throw new InvalidCredentialsError();
    }
    return sessionOf(account);
  }
}

function sessionOf(account: RegisterInput): AuthSession {
  return { userId: `user-${account.username}`, username: account.username, token: 'fake-token' };
}
