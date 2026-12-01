import { GameId } from '@/domain/shared/game-id';
import { LevelState } from '@/domain/progress/level-state';

import { InMemoryProgressRepository } from '../../../tests/fakes/in-memory-progress-repository';
import {
  levelRecord,
  playerProgress,
  progressView as view,
} from '../../../tests/fakes/progress-fixtures';
import { UnavailableProgressRepository } from '../../../tests/fakes/unavailable-progress-repository';
import { SyncProgressUseCase } from './sync-progress';

const SORT = GameId.of('hexa-sort');

const completed = LevelState.Completed;

describe('SyncProgressUseCase', () => {
  it('should_save_merged_progress_in_both_repositories_when_local_and_remote_differ', async () => {
    // Arrange
    const local = new InMemoryProgressRepository(
      playerProgress(SORT, 900, levelRecord(1, 3, 500, completed)),
    );
    const remote = new InMemoryProgressRepository(
      playerProgress(SORT, 1200, levelRecord(2, 1, 400)),
    );
    const useCase = new SyncProgressUseCase(local, remote);

    // Act
    await useCase.execute({ gameId: SORT });

    // Assert
    const expected = {
      highScore: 1200,
      records: [
        { number: 1, state: 'completed', bestStars: 3, bestScore: 500 },
        { number: 2, state: 'unlocked', bestStars: 1, bestScore: 400 },
      ],
    };
    expect({
      local: view(await local.load(SORT)),
      remote: view(await remote.load(SORT)),
    }).toEqual({ local: expected, remote: expected });
  });

  it('should_keep_local_progress_unchanged_when_remote_is_unavailable', async () => {
    // Arrange
    const before = playerProgress(SORT, 900, levelRecord(1, 3, 500, completed));
    const local = new InMemoryProgressRepository(before);
    const useCase = new SyncProgressUseCase(local, new UnavailableProgressRepository());

    // Act
    const sync = useCase.execute({ gameId: SORT });

    // Assert
    await expect(sync).rejects.toThrow('Progress store unavailable');
    expect(view(await local.load(SORT))).toEqual(view(before));
  });
});
