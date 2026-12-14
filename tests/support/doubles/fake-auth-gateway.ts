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

/**
 * Backend accounts kept in memory: rejects wrong credentials and a taken email or username. It
 * keeps the email of every request it receives.
 */
export class FakeAuthGateway implements IAuthGateway {
  readonly emailsReceived: string[] = [];
  private readonly accounts: RegisterInput[];

  constructor(...accounts: RegisterInput[]) {
    this.accounts = [...accounts];
  }

  async register(input: RegisterInput): Promise<AuthSession> {
    this.emailsReceived.push(input.email);
    if (this.accounts.some((a) => a.email === input.email || a.username === input.username)) {
      throw new AccountAlreadyExistsError();
    }
    this.accounts.push(input);
    return sessionOf(input);
  }

  async login(input: LoginInput): Promise<AuthSession> {
    this.emailsReceived.push(input.email);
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
