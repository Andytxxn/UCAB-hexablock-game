import { levelRecord, recordView } from '../../../tests/fakes/progress-fixtures';
import { LevelState } from './level-state';
import { InvalidProgressError } from './progress-errors';

describe('LevelRecord', () => {
  it('should_throw_when_a_played_level_is_locked', () => {
    // Arrange
    const state = LevelState.locked;

    // Act
    const create = () => levelRecord(1, 2, 500, state);

    // Assert
    expect(create).toThrow(InvalidProgressError);
  });

  it('should_keep_highest_stars_and_score_and_completed_when_merging_same_level', () => {
    // Arrange
    const local = levelRecord(4, 3, 500, LevelState.unlocked);
    const remote = levelRecord(4, 1, 900, LevelState.completed);

    // Act
    const merged = local.merge(remote);

    // Assert
    expect(recordView(merged)).toEqual({
      number: 4,
      state: 'completed',
      bestStars: 3,
      bestScore: 900,
    });
  });
});
