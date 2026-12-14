import { AuthorizationDecorator } from '@/application/aspects/authorization-decorator';
import { LoggingDecorator } from '@/application/aspects/logging-decorator';
import { NotAuthenticatedError } from '@/application/aspects/not-authenticated-error';
import { SyncAfterSaveDecorator } from '@/application/aspects/sync-after-save-decorator';
import { IUseCase } from '@/application/ports/in/use-case';
import { NetworkError } from '@/application/ports/out/network-error';
import { LoginUseCase } from '@/application/use-cases/login';
import { FakeAuthGateway } from '@tests/support/doubles/fake-auth-gateway';
import { FakeClock } from '@tests/support/doubles/fake-clock';
import { InMemoryAuthSession } from '@tests/support/doubles/in-memory-auth-session';
import { RecordingLogger } from '@tests/support/doubles/recording-logger';
import { RecordingSyncProgress } from '@tests/support/doubles/recording-sync-progress';
import { StubUseCase } from '@tests/support/doubles/stub-use-case';

import { SessionMother } from '../mothers/session-mother';

const USE_CASE = 'TheUseCase';
const GAME = 'fake-game';
/** What the wrapped use case answers when it succeeds. */
const ANSWER = 42;
/** The account of the sign-in that goes through the logging aspect; the fake backend's token is fixed. */
const ACCOUNT = { username: 'ana', email: 'ana@example.com', password: 'hexa-1234' };
const TOKEN = 'fake-token';

/**
 * Testing API of the aspects (AOP-01 to AOP-03): authorization, logging and the sync after a save, each
 * one a decorator over a use case. The use case they wrap is a stub that answers 42 or fails with a network
 * error, so what is tested is the aspect alone; the session, the logger, the clock and the sync are fakes.
 */
export class AspectsTestAPI {
  private signedIn = false;
  private useCaseFails = false;
  private syncFails = false;
  private clock = new FakeClock(0);
  private readonly session = new InMemoryAuthSession();
  private readonly logger = new RecordingLogger();
  private readonly failure = new NetworkError('offline');
  private inner?: StubUseCase<string, number>;
  private sync?: RecordingSyncProgress;
  private answer?: unknown;
  private error?: unknown;

  givenThePlayerIsSignedIn(): this {
    this.signedIn = true;
    return this;
  }

  givenTheUseCaseFails(): this {
    this.useCaseFails = true;
    return this;
  }

  givenTheUseCaseTakesMilliseconds(elapsed: number): this {
    this.clock = new FakeClock(0, elapsed);
    return this;
  }

  givenTheBackendCannotBeReached(): this {
    this.syncFails = true;
    return this;
  }

  /** A use case behind the authorization aspect. */
  async whenTheProtectedUseCaseRuns(): Promise<this> {
    return this.run(new AuthorizationDecorator(this.wrapped(), this.session));
  }

  /** A use case behind the logging aspect. */
  async whenTheLoggedUseCaseRuns(): Promise<this> {
    return this.run(new LoggingDecorator(this.wrapped(), USE_CASE, this.logger, this.clock));
  }

  /** The real sign-in, with its email and password in and its token out, behind the logging aspect. */
  async whenThePlayerSignsInThroughTheLoggedUseCase(): Promise<this> {
    const login = new LoginUseCase(new FakeAuthGateway(ACCOUNT), this.session);
    const { email, password } = ACCOUNT;
    try {
      await new LoggingDecorator(login, USE_CASE, this.logger, this.clock).execute({
        email,
        password,
      });
    } catch (error) {
      this.error = error;
    }
    return this;
  }

  /** A use case that saves a match, behind the aspect that syncs the game afterwards in the background. */
  async whenTheSavingUseCaseRuns(): Promise<this> {
    this.sync = new RecordingSyncProgress(this.syncFails ? this.failure : undefined);
    await this.run(new SyncAfterSaveDecorator(this.wrapped(), this.sync, GAME, this.session));
    // Lets the sync, which the aspect does not wait for, run to its end.
    await new Promise((resolve) => setTimeout(resolve, 0));
    return this;
  }

  thenTheUseCaseRan(): this {
    expect(this.inner?.executed).toBe(true);
    return this;
  }

  thenTheUseCaseDidNotRun(): this {
    expect(this.inner?.executed).toBe(false);
    return this;
  }

  thenTheCallerGetsTheAnswerOfTheUseCase(): this {
    expect(this.answer).toBe(ANSWER);
    return this;
  }

  thenTheCallerIsRefusedForNotBeingSignedIn(): this {
    expect(this.error).toBeInstanceOf(NotAuthenticatedError);
    return this;
  }

  thenTheErrorOfTheUseCaseReachesTheCaller(): this {
    expect(this.error).toBe(this.failure);
    return this;
  }

  /** One log entry: the use case, that it succeeded and how long it took. */
  thenTheLogSaysTheUseCaseSucceededIn(durationMs: number): this {
    expect(this.logger.entries).toEqual([
      { level: 'info', message: 'use case succeeded', context: { useCase: USE_CASE, durationMs } },
    ]);
    return this;
  }

  /** One log entry: the use case, that it failed, the kind of error and how long it took. */
  thenTheLogSaysTheUseCaseFailedIn(durationMs: number): this {
    expect(this.logger.entries).toEqual([
      {
        level: 'error',
        message: 'use case failed',
        context: { useCase: USE_CASE, durationMs, error: 'NetworkError' },
      },
    ]);
    return this;
  }

  thenTheLogHoldsNeitherThePasswordNorTheToken(): this {
    const log = JSON.stringify(this.logger.entries);
    expect(this.error).toBeUndefined();
    expect(this.logger.entries).toHaveLength(1);
    expect(log).not.toContain(ACCOUNT.password);
    expect(log).not.toContain(TOKEN);
    return this;
  }

  thenTheGameIsSynced(): this {
    expect(this.sync?.synced).toEqual([GAME]);
    return this;
  }

  thenNothingIsSynced(): this {
    expect(this.sync?.synced).toEqual([]);
    return this;
  }

  private wrapped(): StubUseCase<string, number> {
    this.inner = this.useCaseFails
      ? StubUseCase.failing<string, number>(this.failure)
      : StubUseCase.returning<string, number>(ANSWER);
    return this.inner;
  }

  /** Signs the player in if the test said so, runs the decorated use case and keeps its answer or error. */
  private async run(useCase: IUseCase<string, number>): Promise<this> {
    if (this.signedIn) await this.session.save(SessionMother.ofAna());
    try {
      this.answer = await useCase.execute('any input');
    } catch (error) {
      this.error = error;
    }
    return this;
  }
}
