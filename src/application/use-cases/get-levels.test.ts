import { ILevelUnlockPolicy } from '@/domain/progress/level-unlock-policy';
import { LevelState } from '@/domain/progress/level-state';
import { PreviousLevelCompletedUnlock } from '@/domain/progress/previous-level-completed-unlock';

import { fakeLevel } from '../../../tests/fakes/fake-level';
import { InMemoryLevelRepository } from '../../../tests/fakes/in-memory-level-repository';
import { InMemoryProgressRepository } from '../../../tests/fakes/in-memory-progress-repository';
import { levelProgress, levelRecord, noLevels } from '../../../tests/fakes/progress-fixtures';
import { GetLevelsUseCase } from './get-levels';

const FIT = 'hexa-fit';

const threeLevels = () => new InMemoryLevelRepository([1, 2, 3].map((n) => fakeLevel(FIT, n)));

const firstLevelCompleted = () =>
  new InMemoryProgressRepository(
    noLevels,
    levelProgress(FIT, levelRecord(1, 2, 300, LevelState.Completed)),
  );

describe('GetLevelsUseCase', () => {
  it('should_return_each_level_of_the_game_with_its_state_in_the_local_progress', async () => {
    // Arrange
    const useCase = new GetLevelsUseCase(
      threeLevels(),
      firstLevelCompleted(),
      new PreviousLevelCompletedUnlock(),
    );

    // Act
    const result = await useCase.execute({ gameId: FIT });

    // Assert
    expect(result.map(({ level, state }) => [level.number, state])).toEqual([
      [1, 'completed'],
      [2, 'unlocked'],
      [3, 'locked'],
    ]);
  });

  it('should_answer_with_the_given_unlock_policy_when_the_game_uses_another_rule', async () => {
    // Arrange
    const everyLevelOpen: ILevelUnlockPolicy = { stateOf: () => LevelState.Unlocked };
    const useCase = new GetLevelsUseCase(threeLevels(), firstLevelCompleted(), everyLevelOpen);

    // Act
    const result = await useCase.execute({ gameId: FIT });

    // Assert
    expect(result.map(({ state }) => state)).toEqual(['unlocked', 'unlocked', 'unlocked']);
  });
});
