import {
  AuthSession,
  IAuthGateway,
  LoginInput,
  RegisterInput,
} from '@/application/ports/out/auth-gateway';

/** Backend accounts kept in memory: rejects a wrong password and an email already registered. */
export class FakeAuthGateway implements IAuthGateway {
  private readonly accounts: RegisterInput[];

  constructor(...accounts: RegisterInput[]) {
    this.accounts = [...accounts];
  }

  async register(input: RegisterInput): Promise<AuthSession> {
    if (this.accounts.some((account) => account.email === input.email)) {
      throw new Error('Email already registered');
    }
    this.accounts.push(input);
    return sessionOf(input);
  }

  async login(input: LoginInput): Promise<AuthSession> {
    const account = this.accounts.find(
      (a) => a.email === input.email && a.password === input.password,
    );
    if (!account) {
      throw new Error('Invalid credentials');
    }
    return sessionOf(account);
  }
}

function sessionOf(account: RegisterInput): AuthSession {
  return { userId: `user-${account.username}`, username: account.username, token: 'fake-token' };
}
