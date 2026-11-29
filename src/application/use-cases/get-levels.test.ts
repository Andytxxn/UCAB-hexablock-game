import { LevelState } from '@/domain/progress/level-state';
import { GameId } from '@/domain/shared/game-id';

import { FakeLevel } from '../../../tests/fakes/fake-level';
import { InMemoryLevelRepository } from '../../../tests/fakes/in-memory-level-repository';
import { InMemoryProgressRepository } from '../../../tests/fakes/in-memory-progress-repository';
import { levelRecord, playerProgress } from '../../../tests/fakes/progress-fixtures';
import { GetLevelsUseCase } from './get-levels';

const FIT = GameId.of('hexa-fit');

describe('GetLevelsUseCase', () => {
  it('should_return_each_level_of_the_game_with_its_state_in_the_local_progress', async () => {
    // Arrange
    const levels = new InMemoryLevelRepository([1, 2, 3].map((n) => new FakeLevel(FIT, n)));
    const progress = new InMemoryProgressRepository(
      playerProgress(FIT, 0, levelRecord(1, 2, 300, LevelState.completed)),
    );
    const useCase = new GetLevelsUseCase(levels, progress);

    // Act
    const result = await useCase.execute({ gameId: FIT });

    // Assert
    expect(result.map(({ level, state }) => [level.number.value, state.value])).toEqual([
      [1, 'completed'],
      [2, 'unlocked'],
      [3, 'locked'],
    ]);
  });
});
