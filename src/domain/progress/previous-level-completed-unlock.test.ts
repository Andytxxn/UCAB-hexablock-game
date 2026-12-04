import {
  FixtureStats,
  levelProgress,
  levelRecord as level,
  noLevels,
} from '../../../tests/fakes/progress-fixtures';
import { LevelState } from './level-state';
import { PreviousLevelCompletedUnlock } from './previous-level-completed-unlock';

const completed = LevelState.Completed;

const FIT = 'hexa-fit';

const progress = (...levels: FixtureStats[]) => levelProgress(FIT, ...levels);

describe('PreviousLevelCompletedUnlock', () => {
  it('should_unlock_first_level_when_player_has_no_progress', () => {
    // Arrange
    const empty = noLevels(FIT);

    // Act
    const state = new PreviousLevelCompletedUnlock().stateOf(empty, 1);

    // Assert
    expect(state).toBe(LevelState.Unlocked);
  });

  it('should_unlock_next_level_when_previous_level_is_completed', () => {
    // Arrange
    const played = progress(level(1, 2, 300, completed));

    // Act
    const state = new PreviousLevelCompletedUnlock().stateOf(played, 2);

    // Assert
    expect(state).toBe(LevelState.Unlocked);
  });

  it('should_keep_next_level_locked_when_previous_level_is_played_but_not_completed', () => {
    // Arrange
    const played = progress(level(1, 0, 50));

    // Act
    const state = new PreviousLevelCompletedUnlock().stateOf(played, 2);

    // Assert
    expect(state).toBe(LevelState.Locked);
  });

  it('should_return_the_record_state_when_level_has_been_played', () => {
    // Arrange
    const played = progress(level(1, 3, 900, completed));

    // Act
    const state = new PreviousLevelCompletedUnlock().stateOf(played, 1);

    // Assert
    expect(state).toBe(LevelState.Completed);
  });
});
