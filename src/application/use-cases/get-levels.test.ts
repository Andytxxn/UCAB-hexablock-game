import { LevelState } from '@/domain/progress/level-state';

import { fakeLevel } from '../../../tests/fakes/fake-level';
import { InMemoryLevelRepository } from '../../../tests/fakes/in-memory-level-repository';
import { InMemoryProgressRepository } from '../../../tests/fakes/in-memory-progress-repository';
import { levelProgress, levelRecord, noLevels } from '../../../tests/fakes/progress-fixtures';
import { GetLevelsUseCase } from './get-levels';

const FIT = 'hexa-fit';

describe('GetLevelsUseCase', () => {
  it('should_return_each_level_of_the_game_with_its_state_in_the_local_progress', async () => {
    // Arrange
    const levels = new InMemoryLevelRepository([1, 2, 3].map((n) => fakeLevel(FIT, n)));
    const progress = new InMemoryProgressRepository(
      noLevels,
      levelProgress(FIT, levelRecord(1, 2, 300, LevelState.Completed)),
    );
    const useCase = new GetLevelsUseCase(levels, progress);

    // Act
    const result = await useCase.execute({ gameId: FIT });

    // Assert
    expect(result.map(({ level, state }) => [level.number, state])).toEqual([
      [1, 'completed'],
      [2, 'unlocked'],
      [3, 'locked'],
    ]);
  });
});
