import { AuthorizationDecorator } from '@/application/aspects/authorization-decorator';
import { LoginUseCase } from '@/application/use-cases/login';
import { SyncProgressUseCase } from '@/application/use-cases/sync-progress';
import { LevelState } from '@/domain/progress/level-state';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';
import { SortStats } from '@/domain/variants/hexa-sort/sort-stats';
import { levelProgressRepository } from '@/infrastructure/persistence/progress-repositories';
import {
  SESSION_KEY,
  SecureStoreAuthSession,
} from '@/infrastructure/persistence/secure-store-auth-session';
import { sortStatsSchema } from '@/infrastructure/persistence/variants/sort-stats-schema';
import { WebStorageStore } from '@/infrastructure/persistence/web-storage-store';
import { FakeAuthGateway } from '@tests/support/doubles/fake-auth-gateway';
import { FakeProgressGateway } from '@tests/support/doubles/fake-progress-gateway';
import { InMemorySecureStore } from '@tests/support/doubles/in-memory-secure-store';
import { InMemoryWebStorage } from '@tests/support/doubles/in-memory-web-storage';
import { inMemoryDatabase } from '@tests/support/doubles/in-memory-database';
import { SessionMother } from '@tests/support/mothers/session-mother';

/*
 * The device's encrypted store and the browser's storage are in memory. "The app is opened again" and "the
 * page is reloaded" are a new session object over the same store.
 */
const ANA = { username: 'ana', email: 'ana@example.com', password: 'hexa-1234' };

describe('Session on the device: who is signed in outlives the app (SPEC §10, AOP-02)', () => {
  it('should_keep_the_player_signed_in_when_the_app_is_opened_again', async () => {
    // Arrange
    const store = new InMemorySecureStore();
    await new LoginUseCase(new FakeAuthGateway(ANA), new SecureStoreAuthSession(store)).execute({
      email: ANA.email,
      password: ANA.password,
    });

    // Act
    const session = await new SecureStoreAuthSession(store).current();

    // Assert
    expect(session?.username).toBe('ana');
  });

  it('should_have_no_session_when_nobody_has_signed_in', async () => {
    // Arrange
    const store = new InMemorySecureStore();

    // Act
    const session = await new SecureStoreAuthSession(store).current();

    // Assert
    expect(session).toBeNull();
  });

  it('should_have_no_session_when_the_player_signs_out', async () => {
    // Arrange
    const store = new InMemorySecureStore();
    const signedIn = new SecureStoreAuthSession(store);
    await signedIn.save(SessionMother.ofAna());

    // Act
    await signedIn.clear();

    // Assert
    expect(await new SecureStoreAuthSession(store).current()).toBeNull();
  });

  it.each([
    { problem: 'is_not_readable', stored: 'not a session' },
    {
      problem: 'misses_its_token',
      stored: JSON.stringify({ userId: 'user-ana', username: 'ana' }),
    },
  ])('should_have_no_session_when_the_stored_session_$problem', async ({ stored }) => {
    // Arrange
    const store = new InMemorySecureStore({ [SESSION_KEY]: stored });

    // Act
    const session = await new SecureStoreAuthSession(store).current();

    // Assert
    expect(session).toBeNull();
  });

  it('should_keep_the_player_signed_in_when_the_web_page_is_reloaded', async () => {
    // Arrange
    const browser = new InMemoryWebStorage();
    await new SecureStoreAuthSession(new WebStorageStore(browser)).save(SessionMother.ofAna());

    // Act
    const session = await new SecureStoreAuthSession(new WebStorageStore(browser)).current();

    // Assert
    expect(session).toEqual(SessionMother.ofAna());
  });

  it('should_have_no_session_when_the_player_signs_out_on_the_web_page', async () => {
    // Arrange
    const browser = new InMemoryWebStorage();
    const signedIn = new SecureStoreAuthSession(new WebStorageStore(browser));
    await signedIn.save(SessionMother.ofAna());

    // Act
    await signedIn.clear();

    // Assert
    expect(await new SecureStoreAuthSession(new WebStorageStore(browser)).current()).toBeNull();
  });

  it('should_have_no_session_when_the_browser_has_no_storage', async () => {
    // Arrange: a page rendered on the server has no storage
    const session = new SecureStoreAuthSession(new WebStorageStore(undefined));

    // Act
    await session.save(SessionMother.ofAna());

    // Assert
    expect(await session.current()).toBeNull();
  });

  it('should_let_a_protected_action_run_when_the_app_is_opened_again_after_signing_in', async () => {
    // Arrange: the sync needs a session; the backend answers level 1 completed
    const store = new InMemorySecureStore();
    await new LoginUseCase(new FakeAuthGateway(ANA), new SecureStoreAuthSession(store)).execute({
      email: ANA.email,
      password: ANA.password,
    });
    const database = await inMemoryDatabase();
    const device = levelProgressRepository(async () => database, sortStatsSchema);
    const merged = { gameId: HEXA_SORT, levels: [new SortStats(1, LevelState.Completed, 640)] };
    const sync = new AuthorizationDecorator(
      new SyncProgressUseCase(device, new FakeProgressGateway(merged)),
      new SecureStoreAuthSession(store),
    );

    // Act
    await sync.execute({ gameId: HEXA_SORT });

    // Assert
    expect(await device.load(HEXA_SORT)).toStrictEqual(merged);
  });
});
