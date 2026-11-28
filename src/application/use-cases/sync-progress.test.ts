import { toGameId } from '@/domain/progress/game-id';
import { LevelRecord, LevelRecordProps } from '@/domain/progress/level-record';
import { PlayerProgress } from '@/domain/progress/player-progress';

import { InMemoryProgressRepository } from '../../../tests/fakes/in-memory-progress-repository';
import { UnavailableProgressRepository } from '../../../tests/fakes/unavailable-progress-repository';
import { SyncProgressUseCase } from './sync-progress';

const SORT = toGameId('hexa-sort');

const progress = (highScore: number, ...records: LevelRecordProps[]) =>
  PlayerProgress.create({ gameId: SORT, highScore, records: records.map(LevelRecord.create) });

/** Public data of a progress, so results can be compared with toEqual. */
const view = (p: PlayerProgress) => ({
  highScore: p.highScore,
  records: p.records.map((r) => ({ ...r })),
});

describe('SyncProgressUseCase', () => {
  it('should_save_merged_progress_in_both_repositories_when_local_and_remote_differ', async () => {
    // Arrange
    const local = new InMemoryProgressRepository(
      progress(900, { number: 1, stars: 3, bestScore: 500, completed: true }),
    );
    const remote = new InMemoryProgressRepository(
      progress(1200, { number: 2, stars: 1, bestScore: 400, completed: false }),
    );
    const useCase = new SyncProgressUseCase(local, remote);

    // Act
    await useCase.execute({ gameId: SORT });

    // Assert
    const expected = {
      highScore: 1200,
      records: [
        { number: 1, stars: 3, bestScore: 500, completed: true },
        { number: 2, stars: 1, bestScore: 400, completed: false },
      ],
    };
    expect({
      local: view(await local.load(SORT)),
      remote: view(await remote.load(SORT)),
    }).toEqual({ local: expected, remote: expected });
  });

  it('should_keep_local_progress_unchanged_when_remote_is_unavailable', async () => {
    // Arrange
    const before = progress(900, { number: 1, stars: 3, bestScore: 500, completed: true });
    const local = new InMemoryProgressRepository(before);
    const useCase = new SyncProgressUseCase(local, new UnavailableProgressRepository());

    // Act
    const sync = useCase.execute({ gameId: SORT });

    // Assert
    await expect(sync).rejects.toThrow('Progress store unavailable');
    expect(view(await local.load(SORT))).toEqual(view(before));
  });
});
