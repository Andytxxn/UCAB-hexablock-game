import {
  FixtureStats,
  levelRecord as level,
  noLevels,
} from '../../../tests/fakes/progress-fixtures';
import { LevelRecord } from './level-record';
import { LevelState } from './level-state';
import { LevelProgress } from './level-progress';
import { levelState } from './level-rules';

const completed = LevelState.Completed;

const progress = (...levels: LevelRecord<FixtureStats>[]): LevelProgress<FixtureStats> => ({
  levels,
});

describe('levelState', () => {
  it('should_unlock_first_level_when_player_has_no_progress', () => {
    // Arrange
    const empty = noLevels;

    // Act
    const state = levelState(empty, 1);

    // Assert
    expect(state).toBe(LevelState.Unlocked);
  });

  it('should_unlock_next_level_when_previous_level_is_completed', () => {
    // Arrange
    const played = progress(level(1, 2, 300, completed));

    // Act
    const state = levelState(played, 2);

    // Assert
    expect(state).toBe(LevelState.Unlocked);
  });

  it('should_keep_next_level_locked_when_previous_level_is_played_but_not_completed', () => {
    // Arrange
    const played = progress(level(1, 0, 50));

    // Act
    const state = levelState(played, 2);

    // Assert
    expect(state).toBe(LevelState.Locked);
  });

  it('should_return_the_record_state_when_level_has_been_played', () => {
    // Arrange
    const played = progress(level(1, 3, 900, completed));

    // Act
    const state = levelState(played, 1);

    // Assert
    expect(state).toBe(LevelState.Completed);
  });
});
