import { NetworkError } from '@/application/ports/out/network-error';

import { InMemoryAuthSession } from '../../../tests/fakes/in-memory-auth-session';
import { RecordingSyncProgress } from '../../../tests/fakes/recording-sync-progress';
import { StubUseCase } from '../../../tests/fakes/stub-use-case';
import { SyncAfterSaveDecorator } from './sync-after-save-decorator';

/** Lets the sync that the decorator started without waiting run to its end. */
const backgroundWork = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('SyncAfterSaveDecorator', () => {
  it('should_return_saved_stats_and_sync_the_game_when_session_exists_and_sync_fails', async () => {
    // Arrange
    const session = new InMemoryAuthSession();
    await session.save({ userId: 'user-ana', username: 'ana', token: 'token' });
    const sync = new RecordingSyncProgress(new NetworkError('offline'));
    const save = StubUseCase.returning<string, number>(42);
    const useCase = new SyncAfterSaveDecorator(save, sync, 'fake-game', session);

    // Act
    const result = await useCase.execute('finished match');
    await backgroundWork();

    // Assert
    expect({ result, synced: sync.synced }).toEqual({ result: 42, synced: ['fake-game'] });
  });
});
