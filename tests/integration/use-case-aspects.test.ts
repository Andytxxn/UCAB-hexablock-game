import { AuthorizationDecorator } from '@/application/aspects/authorization-decorator';
import { LoggingDecorator } from '@/application/aspects/logging-decorator';
import { NotAuthenticatedError } from '@/application/aspects/not-authenticated-error';
import { SyncProgressUseCase } from '@/application/use-cases/sync-progress';
import { LevelState } from '@/domain/progress/level-state';

import { FakeClock } from '../fakes/fake-clock';
import { FakeProgressGateway } from '../fakes/fake-progress-gateway';
import { InMemoryAuthSession } from '../fakes/in-memory-auth-session';
import { InMemoryProgressRepository } from '../fakes/in-memory-progress-repository';
import { levelProgress, levelRecord, noLevels } from '../fakes/progress-fixtures';
import { RecordingLogger } from '../fakes/recording-logger';

const SORT = 'hexa-sort';

const progress = (bestScore: number, level: number) =>
  levelProgress(SORT, levelRecord(level, 1, bestScore, LevelState.Completed));

describe('SyncProgressUseCase wrapped by the logging and authorization aspects', () => {
  it('should_log_failure_and_leave_progress_untouched_when_no_session', async () => {
    // Arrange
    const local = new InMemoryProgressRepository(noLevels, progress(900, 1));
    const backend = new FakeProgressGateway(progress(1200, 2));
    const logger = new RecordingLogger();
    const useCase = new LoggingDecorator(
      new AuthorizationDecorator(
        new SyncProgressUseCase(local, backend),
        new InMemoryAuthSession(),
      ),
      'SyncProgress',
      logger,
      new FakeClock(1000, 1005),
    );

    // Act
    const sync = useCase.execute({ gameId: SORT });

    // Assert
    await expect(sync).rejects.toThrow(NotAuthenticatedError);
    expect({
      entries: logger.entries,
      local: await local.load(SORT),
      sent: backend.received,
    }).toEqual({
      entries: [
        {
          level: 'error',
          message: 'use case failed',
          context: { useCase: 'SyncProgress', durationMs: 5, error: 'NotAuthenticatedError' },
        },
      ],
      local: progress(900, 1),
      sent: [],
    });
  });
});
