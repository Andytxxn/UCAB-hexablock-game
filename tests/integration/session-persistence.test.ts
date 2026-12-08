import { AuthorizationDecorator } from '@/application/aspects/authorization-decorator';
import { LoginUseCase } from '@/application/use-cases/login';
import { SyncProgressUseCase } from '@/application/use-cases/sync-progress';
import { LevelState } from '@/domain/progress/level-state';
import { SortStats } from '@/domain/variants/hexa-sort/sort-stats';
import { levelProgressRepository } from '@/infrastructure/persistence/progress-repositories';
import { SecureStoreAuthSession } from '@/infrastructure/persistence/secure-store-auth-session';
import { sortStatsSchema } from '@/infrastructure/persistence/variants/sort-stats-schema';

import { FakeAuthGateway } from '../fakes/fake-auth-gateway';
import { FakeProgressGateway } from '../fakes/fake-progress-gateway';
import { InMemorySecureStore } from '../fakes/in-memory-secure-store';
import { inMemoryDatabase } from '../support/in-memory-database';

const SORT = 'hexa-sort';
const ANA = { username: 'ana', email: 'ana@example.com', password: 'secret-123' };

describe('a session kept on the device', () => {
  it('should_let_an_authorized_use_case_run_when_the_app_is_reopened_after_login', async () => {
    // Arrange
    const store = new InMemorySecureStore();
    await new LoginUseCase(new FakeAuthGateway(ANA), new SecureStoreAuthSession(store)).execute({
      email: ANA.email,
      password: ANA.password,
    });
    const database = await inMemoryDatabase();
    const local = levelProgressRepository(async () => database, sortStatsSchema);
    const merged = { gameId: SORT, levels: [new SortStats(1, LevelState.Completed, 640)] };
    const sync = new AuthorizationDecorator(
      new SyncProgressUseCase(local, new FakeProgressGateway(merged)),
      new SecureStoreAuthSession(store),
    );

    // Act
    await sync.execute({ gameId: SORT });

    // Assert
    expect(await local.load(SORT)).toStrictEqual(merged);
  });
});
