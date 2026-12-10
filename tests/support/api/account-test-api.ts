import {
  AccountAlreadyExistsError,
  InvalidCredentialsError,
} from '@/application/ports/out/auth-errors';
import { AuthSession } from '@/application/ports/out/auth-gateway';
import { LoginUseCase } from '@/application/use-cases/login';
import { RegisterUseCase } from '@/application/use-cases/register';
import { FakeAuthGateway } from '@tests/support/doubles/fake-auth-gateway';
import { InMemoryAuthSession } from '@tests/support/doubles/in-memory-auth-session';

/** An account as the player types it. */
export interface Account {
  readonly username: string;
  readonly email: string;
  readonly password: string;
}

/**
 * Testing API of the account (SPEC §10): registering and signing in against a fake backend that keeps its
 * accounts in memory, with the session kept in memory too.
 */
export class AccountTestAPI {
  private readonly accounts: Account[] = [];
  private readonly session = new InMemoryAuthSession();
  private signedIn: AuthSession | null = null;
  private error?: unknown;

  /** An account that already exists on the backend. */
  givenAnAccountOf(account: Account): this {
    this.accounts.push(account);
    return this;
  }

  async whenThePlayerRegisters(account: Account): Promise<this> {
    return this.attempt(() => new RegisterUseCase(this.backend(), this.session).execute(account));
  }

  async whenThePlayerSignsIn(email: string, password: string): Promise<this> {
    return this.attempt(() =>
      new LoginUseCase(this.backend(), this.session).execute({ email, password }),
    );
  }

  thenThePlayerIsSignedInAs(username: string): this {
    expect(this.signedIn?.username).toBe(username);
    return this;
  }

  thenThePlayerIsSignedOut(): this {
    expect(this.signedIn).toBeNull();
    return this;
  }

  thenTheAccountIsRefusedAsAlreadyRegistered(): this {
    expect(this.error).toBeInstanceOf(AccountAlreadyExistsError);
    return this;
  }

  thenTheCredentialsAreRejected(): this {
    expect(this.error).toBeInstanceOf(InvalidCredentialsError);
    return this;
  }

  private backend(): FakeAuthGateway {
    return new FakeAuthGateway(...this.accounts);
  }

  /** Runs the use case, keeps its error and reads who is signed in afterwards. */
  private async attempt(useCase: () => Promise<unknown>): Promise<this> {
    try {
      await useCase();
    } catch (error) {
      this.error = error;
    }
    this.signedIn = await this.session.current();
    return this;
  }
}
