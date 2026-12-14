import { AuthorizationDecorator } from '@/application/aspects/authorization-decorator';
import { LoggingDecorator } from '@/application/aspects/logging-decorator';
import { NotAuthenticatedError } from '@/application/aspects/not-authenticated-error';
import { SyncProgressUseCase } from '@/application/use-cases/sync-progress';
import { LevelDefinition } from '@/domain/levels/level-definition';
import { HEXA_FIT } from '@/domain/variants/hexa-fit/hexa-fit-id';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';
import { BUNDLED_LEVELS } from '@/infrastructure/levels/bundled-levels';
import { ConfiguredLevelRepository } from '@/infrastructure/levels/configured-level-repository';
import { FitLevelDecoder } from '@/infrastructure/levels/fit-level-decoder';
import { SortLevelDecoder } from '@/infrastructure/levels/sort-level-decoder';
import {
  SESSION_KEY,
  SecureStoreAuthSession,
} from '@/infrastructure/persistence/secure-store-auth-session';
import { BACKEND, SESSION } from '@/main/backend';
import { GAMES } from '@/main/games';
import { LEVELS } from '@/main/level-catalog';
import { sessionStore } from '@/main/session-store';
import { UnknownGameError, UseCaseByGame } from '@/main/use-case-by-game';
import { VARIANTS } from '@/main/variant-registry';
import { FakeClock } from '@tests/support/doubles/fake-clock';
import { FakeProgressGateway } from '@tests/support/doubles/fake-progress-gateway';
import { InMemoryAuthSession } from '@tests/support/doubles/in-memory-auth-session';
import { InMemoryProgressRepository } from '@tests/support/doubles/in-memory-progress-repository';
import { InMemorySecureStore } from '@tests/support/doubles/in-memory-secure-store';
import { RecordingLogger } from '@tests/support/doubles/recording-logger';
import { StubUseCase } from '@tests/support/doubles/stub-use-case';
import { FakeProgressMother } from '@tests/support/mothers/fake-progress-mother';
import { SessionMother } from '@tests/support/mothers/session-mother';

/** The network of a backend that was asleep: it answers `body` after `delayMs`, unless the app gives up first. */
const answeringAfter =
  (delayMs: number, body: unknown): typeof fetch =>
  (_url, init) =>
    new Promise((resolve, reject) => {
      setTimeout(() => resolve(new Response(JSON.stringify(body))), delayMs);
      init?.signal?.addEventListener('abort', () => reject(new Error('Aborted')));
    });

type ByGame = { readonly gameId: string };

describe('App wiring: the composition root of src/main (AOP-05, FUN-03)', () => {
  it('should_start_a_match_when_any_registered_game_is_chosen', async () => {
    // Arrange: a level game starts on its first bundled level
    const firstLevels = new Map<string, LevelDefinition | null>([
      [
        HEXA_FIT,
        await new ConfiguredLevelRepository(
          HEXA_FIT,
          BUNDLED_LEVELS,
          new FitLevelDecoder(),
        ).findByNumber(HEXA_FIT, 1),
      ],
      [
        HEXA_SORT,
        await new ConfiguredLevelRepository(
          HEXA_SORT,
          BUNDLED_LEVELS,
          new SortLevelDecoder(),
        ).findByNumber(HEXA_SORT, 1),
      ],
    ]);

    // Act
    const showingABoard: string[] = [];
    for (const { gameId } of GAMES) {
      const match = VARIANTS.create(gameId);
      await match?.start(firstLevels.get(gameId) ?? undefined);
      if (match?.view()?.cells.length) showingABoard.push(gameId);
    }

    // Assert
    expect(showingABoard).toEqual(['hexa-lines', 'hexa-fit', 'hexa-sort', 'hexa-merge']);
  });

  it('should_offer_levels_only_in_the_level_games_when_the_ranking_asks_for_them', () => {
    // Arrange
    const gameIds = GAMES.map(({ gameId }) => gameId);

    // Act
    const withLevels = gameIds.filter((gameId) => LEVELS.getLevels(gameId) !== undefined);

    // Assert
    expect(withLevels).toEqual(['hexa-fit', 'hexa-sort']);
  });

  it('should_save_with_the_use_case_of_the_game_played_when_several_games_are_registered', async () => {
    // Arrange
    const byGame = new UseCaseByGame<ByGame, string>(
      new Map([
        ['hexa-fit', StubUseCase.returning<ByGame, string>('the use case of hexa fit')],
        ['hexa-sort', StubUseCase.returning<ByGame, string>('the use case of hexa sort')],
      ]),
    );

    // Act
    const answer = await byGame.execute({ gameId: 'hexa-sort' });

    // Assert
    expect(answer).toBe('the use case of hexa sort');
  });

  it('should_reject_the_request_when_the_game_is_not_registered', async () => {
    // Arrange
    const byGame = new UseCaseByGame<ByGame, string>(new Map());

    // Act
    const answer = byGame.execute({ gameId: 'hexa-chess' });

    // Assert
    await expect(answer).rejects.toThrow(UnknownGameError);
  });

  it('should_refuse_to_sync_and_log_it_when_the_player_is_not_signed_in', async () => {
    // Arrange: the sync as the app wraps it, logging around authorization, with nobody signed in
    const onTheDevice = FakeProgressMother.withAHighScoreOf(50);
    const device = new InMemoryProgressRepository(FakeProgressMother.neverPlayed, onTheDevice);
    const backend = new FakeProgressGateway(FakeProgressMother.withAHighScoreOf(80));
    const logger = new RecordingLogger();
    const sync = new LoggingDecorator(
      new AuthorizationDecorator(
        new SyncProgressUseCase(device, backend),
        new InMemoryAuthSession(),
      ),
      'SyncProgress',
      logger,
      new FakeClock(1000, 1005),
    );

    // Act
    const syncing = sync.execute({ gameId: FakeProgressMother.GAME });

    // Assert
    await expect(syncing).rejects.toThrow(NotAuthenticatedError);
    expect({
      logged: logger.entries,
      onTheDevice: await device.load(FakeProgressMother.GAME),
      sent: backend.received,
    }).toEqual({
      logged: [
        {
          level: 'error',
          message: 'use case failed',
          context: { useCase: 'SyncProgress', durationMs: 5, error: 'NotAuthenticatedError' },
        },
      ],
      onTheDevice,
      sent: [],
    });
  });

  it('should_keep_the_session_in_the_browser_when_the_app_runs_on_web', async () => {
    // Arrange
    const stores = { device: new InMemorySecureStore(), browser: new InMemorySecureStore() };

    // Act
    await new SecureStoreAuthSession(sessionStore('web', stores)).save(SessionMother.ofAna());

    // Assert
    expect({
      browser: (await stores.browser.getItemAsync(SESSION_KEY)) !== null,
      device: (await stores.device.getItemAsync(SESSION_KEY)) !== null,
    }).toEqual({ browser: true, device: false });
  });

  it.each(['android', 'ios'])(
    'should_keep_the_session_encrypted_on_the_device_when_the_app_runs_on_%s',
    async (platform) => {
      // Arrange
      const stores = { device: new InMemorySecureStore(), browser: new InMemorySecureStore() };

      // Act
      await new SecureStoreAuthSession(sessionStore(platform, stores)).save(SessionMother.ofAna());

      // Assert
      expect({
        browser: (await stores.browser.getItemAsync(SESSION_KEY)) !== null,
        device: (await stores.device.getItemAsync(SESSION_KEY)) !== null,
      }).toEqual({ browser: false, device: true });
    },
  );

  describe('with a backend that was asleep', () => {
    const realFetch = globalThis.fetch;
    const realUrl = process.env.EXPO_PUBLIC_API_URL;

    afterEach(() => {
      jest.useRealTimers();
      jest.restoreAllMocks();
      globalThis.fetch = realFetch;
      if (realUrl === undefined) delete process.env.EXPO_PUBLIC_API_URL;
      else process.env.EXPO_PUBLIC_API_URL = realUrl;
    });

    it('should_wait_for_the_ranking_when_the_backend_takes_50_seconds_to_wake_up', async () => {
      // Arrange: the player is signed in
      jest.useFakeTimers();
      jest.spyOn(SESSION, 'current').mockResolvedValue(SessionMother.ofAna());
      process.env.EXPO_PUBLIC_API_URL = 'https://api.test';
      globalThis.fetch = answeringAfter(50_000, [{ rank: 1, username: 'ana', score: 500 }]);

      // Act
      const ranking = BACKEND.getLeaderboard
        .execute({ gameId: 'hexa-lines', limit: 20 })
        .catch((error: Error) => error.name);
      await jest.advanceTimersByTimeAsync(50_000);

      // Assert
      expect(await ranking).toEqual([{ rank: 1, username: 'ana', score: 500 }]);
    });
  });
});
