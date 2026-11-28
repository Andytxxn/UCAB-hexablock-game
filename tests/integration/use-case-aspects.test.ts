import { AuthorizationDecorator } from '@/application/aspects/authorization-decorator';
import { LoggingDecorator } from '@/application/aspects/logging-decorator';
import { NotAuthenticatedError } from '@/application/aspects/not-authenticated-error';
import { SyncProgressUseCase } from '@/application/use-cases/sync-progress';
import { toGameId } from '@/domain/progress/game-id';
import { LevelRecord } from '@/domain/progress/level-record';
import { PlayerProgress } from '@/domain/progress/player-progress';

import { FakeClock } from '../fakes/fake-clock';
import { InMemoryAuthSession } from '../fakes/in-memory-auth-session';
import { InMemoryProgressRepository } from '../fakes/in-memory-progress-repository';
import { RecordingLogger } from '../fakes/recording-logger';

const SORT = toGameId('hexa-sort');

const progress = (highScore: number, level: number) =>
  PlayerProgress.create({
    gameId: SORT,
    highScore,
    records: [
      LevelRecord.create({ number: level, stars: 1, bestScore: highScore, completed: true }),
    ],
  });

/** Public data of a progress, so results can be compared with toEqual. */
const view = (p: PlayerProgress) => ({
  highScore: p.highScore,
  records: p.records.map((r) => ({ ...r })),
});

describe('SyncProgressUseCase wrapped by the logging and authorization aspects', () => {
  it('should_log_failure_and_leave_progress_untouched_when_no_session', async () => {
    // Arrange
    const local = new InMemoryProgressRepository(progress(900, 1));
    const remote = new InMemoryProgressRepository(progress(1200, 2));
    const logger = new RecordingLogger();
    const useCase = new LoggingDecorator(
      new AuthorizationDecorator(new SyncProgressUseCase(local, remote), new InMemoryAuthSession()),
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
      local: view(await local.load(SORT)),
      remote: view(await remote.load(SORT)),
    }).toEqual({
      entries: [
        {
          level: 'error',
          message: 'use case failed',
          context: { useCase: 'SyncProgress', durationMs: 5, error: 'NotAuthenticatedError' },
        },
      ],
      local: view(progress(900, 1)),
      remote: view(progress(1200, 2)),
    });
  });
});
