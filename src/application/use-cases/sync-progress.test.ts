import { LevelState } from '@/domain/progress/level-state';

import { FakeProgressGateway } from '../../../tests/fakes/fake-progress-gateway';
import { InMemoryProgressRepository } from '../../../tests/fakes/in-memory-progress-repository';
import { levelRecord, playerProgress } from '../../../tests/fakes/progress-fixtures';
import { UnavailableProgressGateway } from '../../../tests/fakes/unavailable-progress-gateway';
import { SyncProgressUseCase } from './sync-progress';

const SORT = 'hexa-sort';

const completed = LevelState.Completed;

describe('SyncProgressUseCase', () => {
  it('should_send_the_local_progress_to_the_backend_when_syncing', async () => {
    // Arrange
    const mine = playerProgress(SORT, 900, levelRecord(1, 3, 500, completed));
    const backend = new FakeProgressGateway(playerProgress(SORT, 1200));
    const useCase = new SyncProgressUseCase(new InMemoryProgressRepository(mine), backend);

    // Act
    await useCase.execute({ gameId: SORT });

    // Assert
    expect(backend.received).toEqual([mine]);
  });

  it('should_keep_locally_the_progress_the_backend_returns_when_syncing', async () => {
    // Arrange
    const merged = playerProgress(
      SORT,
      1200,
      levelRecord(1, 3, 500, completed),
      levelRecord(2, 1, 400),
    );
    const local = new InMemoryProgressRepository(
      playerProgress(SORT, 900, levelRecord(1, 3, 500, completed)),
    );
    const useCase = new SyncProgressUseCase(local, new FakeProgressGateway(merged));

    // Act
    await useCase.execute({ gameId: SORT });

    // Assert
    expect(await local.load(SORT)).toEqual(merged);
  });

  it('should_keep_local_progress_unchanged_when_the_backend_is_unavailable', async () => {
    // Arrange
    const before = playerProgress(SORT, 900, levelRecord(1, 3, 500, completed));
    const local = new InMemoryProgressRepository(before);
    const useCase = new SyncProgressUseCase(local, new UnavailableProgressGateway());

    // Act
    const sync = useCase.execute({ gameId: SORT });

    // Assert
    await expect(sync).rejects.toThrow('Progress backend unavailable');
    expect(await local.load(SORT)).toEqual(before);
  });
});
