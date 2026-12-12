import { IProgressRepository } from '@/application/ports/out/progress-repository';
import { ResetProgressUseCase } from '@/application/use-cases/reset-progress';
import { SignOutUseCase } from '@/application/use-cases/sign-out';
import { AuthSession } from '@/application/ports/out/auth-gateway';
import { EndlessProgress } from '@/domain/progress/endless-progress';
import { FakeStats, FakeVariantFactory } from '@tests/support/doubles/fake-variant';
import { InMemoryAuthSession } from '@tests/support/doubles/in-memory-auth-session';
import { InMemoryProgressRepository } from '@tests/support/doubles/in-memory-progress-repository';
import { UnavailableProgressRepository } from '@tests/support/doubles/unavailable-progress-repository';

import { FakeProgressMother } from '../mothers/fake-progress-mother';
import { SessionMother } from '../mothers/session-mother';

type FakeProgress = EndlessProgress<FakeStats>;

/**
 * Testing API of signing out (SPEC §10): the progress kept on the device belongs to no account, so signing out
 * must leave every game without progress before it clears the session. Each game is the fake variant over its
 * own in-memory repository, reset by the real ResetProgress use case; the session is kept in memory.
 */
export class SigningOutTestAPI {
  private readonly session = new InMemoryAuthSession();
  private signedInAtStart = false;
  private games: IProgressRepository<FakeProgress>[] = [this.emptyRepository()];
  private stored: FakeProgress[] = [];
  private signedIn: AuthSession | null = null;
  private error?: unknown;

  givenThePlayerIsSignedIn(): this {
    this.signedInAtStart = true;
    return this;
  }

  givenTwoGamesWithAStoredHighScoreOf(points: number): this {
    this.games = [this.repositoryWith(points), this.repositoryWith(points)];
    return this;
  }

  /** The device can read its progress but cannot write it. */
  givenTheDeviceCannotStoreProgress(): this {
    this.games = [new UnavailableProgressRepository(FakeProgressMother.withAHighScoreOf(50))];
    return this;
  }

  async whenThePlayerSignsOut(): Promise<this> {
    if (this.signedInAtStart) await this.session.save(SessionMother.ofAna());
    const resets = this.games.map(
      (repository) => new ResetProgressUseCase(new FakeVariantFactory(), repository),
    );
    try {
      await new SignOutUseCase(resets, this.session).execute();
    } catch (error) {
      this.error = error;
    }
    this.stored = await Promise.all(
      this.games.map((repository) => repository.load(FakeProgressMother.GAME)),
    );
    this.signedIn = await this.session.current();
    return this;
  }

  thenNoGameKeepsAHighScore(): this {
    expect(this.stored.map(({ best }) => best)).toEqual([undefined, undefined]);
    return this;
  }

  thenThePlayerIsSignedOut(): this {
    expect(this.signedIn).toBeNull();
    return this;
  }

  thenThePlayerIsSignedInAs(username: string): this {
    expect(this.signedIn?.username).toBe(username);
    return this;
  }

  thenTheSignOutFails(): this {
    expect(this.error).toBeInstanceOf(Error);
    return this;
  }

  private emptyRepository(): InMemoryProgressRepository<FakeProgress> {
    return new InMemoryProgressRepository<FakeProgress>(() => FakeProgressMother.neverPlayed());
  }

  private repositoryWith(points: number): InMemoryProgressRepository<FakeProgress> {
    return new InMemoryProgressRepository<FakeProgress>(
      () => FakeProgressMother.neverPlayed(),
      FakeProgressMother.withAHighScoreOf(points),
    );
  }
}
