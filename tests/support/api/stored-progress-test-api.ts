import { IProgressGateway } from '@/application/ports/out/progress-gateway';
import { GetBestResultUseCase } from '@/application/use-cases/get-best-result';
import { SaveProgressUseCase } from '@/application/use-cases/save-progress';
import { SyncProgressUseCase } from '@/application/use-cases/sync-progress';
import { GameEventBus } from '@/domain/engine/game-event-bus';
import { EndlessProgress } from '@/domain/progress/endless-progress';
import { FakeClock } from '@tests/support/doubles/fake-clock';
import { FakeProgressGateway } from '@tests/support/doubles/fake-progress-gateway';
import { FakeMove, FakeStats, FakeVariantFactory } from '@tests/support/doubles/fake-variant';
import { InMemoryProgressRepository } from '@tests/support/doubles/in-memory-progress-repository';
import { UnavailableProgressGateway } from '@tests/support/doubles/unavailable-progress-gateway';

import { FakeProgressMother } from '../mothers/fake-progress-mother';

type FakeProgress = EndlessProgress<FakeStats>;

/**
 * Testing API of the progress kept on the device and on the backend (FUN-04, FUN-09, SPEC §10): saving the
 * result of a finished match and syncing. It uses the fake variant, whose progress is the match with the
 * most points, over an in-memory repository and a fake backend.
 */
export class StoredProgressTestAPI {
  private onTheDevice?: FakeProgress;
  private backendAnswer?: FakeProgress;
  private backendIsUp = true;
  private clock = new FakeClock(0);
  private stored?: FakeProgress;
  private returned?: FakeStats;
  private received: FakeProgress[] = [];
  private error?: unknown;
  /** The points of the best result a new match was told to beat; `null` when there is none. */
  private toBeat?: number | null;

  givenAStoredHighScoreOf(points: number): this {
    this.onTheDevice = FakeProgressMother.withAHighScoreOf(points);
    return this;
  }

  /** What the backend answers to a sync, after merging with what it had. */
  givenTheBackendAnswersAHighScoreOf(points: number): this {
    this.backendAnswer = FakeProgressMother.withAHighScoreOf(points);
    return this;
  }

  givenTheBackendIsUnavailable(): this {
    this.backendIsUp = false;
    return this;
  }

  /** The match took 1 second when it ended; read again later, the clock says 9. */
  givenTheClockKeepsRunningAfterTheMatch(): this {
    this.clock = new FakeClock(0, 1000, 9000);
    return this;
  }

  async whenAMatchEndsWithAScoreOf(points: number): Promise<this> {
    const factory = new FakeVariantFactory(0, 0, this.clock);
    const repository = this.repository();
    const match = factory.createMatch(new GameEventBus());
    match.submitMove(FakeMove.adding(points));

    this.returned = await new SaveProgressUseCase(factory, repository).execute({ match });
    this.stored = await repository.load(FakeProgressMother.GAME);
    return this;
  }

  /** A match that has just started asks for the best result on the device. */
  async whenANewMatchAsksForTheBestResult(): Promise<this> {
    const factory = new FakeVariantFactory(0, 0, this.clock);
    const match = factory.createMatch(new GameEventBus());
    const best = await new GetBestResultUseCase(factory, this.repository()).execute({ match });
    this.toBeat = best?.points ?? null;
    return this;
  }

  async whenTheProgressIsSynced(): Promise<this> {
    const repository = this.repository();
    const backend = new FakeProgressGateway(this.backendAnswer ?? FakeProgressMother.neverPlayed());
    const gateway: IProgressGateway<FakeProgress> = this.backendIsUp
      ? backend
      : new UnavailableProgressGateway();
    try {
      await new SyncProgressUseCase(repository, gateway).execute({
        gameId: FakeProgressMother.GAME,
      });
    } catch (error) {
      this.error = error;
    }
    this.received = backend.received;
    this.stored = await repository.load(FakeProgressMother.GAME);
    return this;
  }

  thenTheStoredHighScoreIs(points: number): this {
    expect(this.stored?.best?.points).toBe(points);
    return this;
  }

  /** What the use case handed back is the very result the device now holds. */
  thenTheResultReturnedIsTheOneStored(): this {
    expect(this.returned).toBeDefined();
    expect(this.returned).toEqual(this.stored?.best);
    return this;
  }

  thenTheMatchLastedMilliseconds(elapsedMs: number): this {
    expect(this.returned?.elapsedMs).toBe(elapsedMs);
    return this;
  }

  thenTheBackendReceivedAHighScoreOf(points: number): this {
    expect(this.received.map((progress) => progress.best?.points)).toEqual([points]);
    return this;
  }

  thenTheBestResultGivenScored(points: number): this {
    expect(this.toBeat).toBe(points);
    return this;
  }

  thenNoBestResultIsGiven(): this {
    expect(this.toBeat).toBeNull();
    return this;
  }

  thenTheSyncFails(): this {
    expect(this.error).toBeInstanceOf(Error);
    return this;
  }

  private repository(): InMemoryProgressRepository<FakeProgress> {
    const seed = this.onTheDevice ? [this.onTheDevice] : [];
    return new InMemoryProgressRepository<FakeProgress>(
      () => FakeProgressMother.neverPlayed(),
      ...seed,
    );
  }
}
