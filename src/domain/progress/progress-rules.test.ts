import { levelRecord as level, playerProgress } from '../../../tests/fakes/progress-fixtures';
import { LevelRecord } from './level-record';
import { LevelState } from './level-state';
import { ProgressMismatchError } from './progress-errors';
import { emptyProgress, levelState, mergeProgress } from './progress-rules';

const LINES = 'hexa-lines';
const completed = LevelState.Completed;

const progress = (highScore: number, ...levels: LevelRecord[]) =>
  playerProgress(LINES, highScore, ...levels);

describe('mergeProgress', () => {
  it('should_keep_highest_high_score_when_merging', () => {
    // Arrange
    const local = progress(1200);
    const remote = progress(800);

    // Act
    const merged = mergeProgress(local, remote);

    // Assert
    expect(merged.highScore).toBe(1200);
  });

  it('should_keep_highest_stars_and_best_score_when_level_exists_on_both_sides', () => {
    // Arrange
    const local = progress(0, level(1, 3, 500));
    const remote = progress(0, level(1, 1, 900));

    // Act
    const merged = mergeProgress(local, remote);

    // Assert
    expect(merged.levels).toEqual([level(1, 3, 900)]);
  });

  it('should_mark_level_completed_when_completed_on_either_side', () => {
    // Arrange
    const local = progress(0, level(1, 2, 300));
    const remote = progress(0, level(1, 2, 300, completed));

    // Act
    const merged = mergeProgress(local, remote);

    // Assert
    expect(merged.levels[0]?.state).toBe(completed);
  });

  it('should_keep_level_when_it_exists_on_only_one_side', () => {
    // Arrange
    const local = progress(0, level(1, 3, 1200, completed));
    const remote = progress(0, level(2, 1, 400));

    // Act
    const merged = mergeProgress(local, remote);

    // Assert
    expect(merged.levels).toEqual([level(1, 3, 1200, completed), level(2, 1, 400)]);
  });

  it('should_sort_levels_by_number_when_merging', () => {
    // Arrange
    const local = progress(0, level(3, 1, 100));
    const remote = progress(0, level(1, 2, 200));

    // Act
    const merged = mergeProgress(local, remote);

    // Assert
    expect(merged.levels.map(({ number }) => number)).toEqual([1, 3]);
  });

  it('should_collapse_duplicate_levels_when_one_side_repeats_a_level', () => {
    // Arrange
    const local = progress(0, level(1, 1, 10), level(1, 3, 5));

    // Act
    const merged = mergeProgress(local, emptyProgress(LINES));

    // Assert
    expect(merged.levels).toEqual([level(1, 3, 10)]);
  });

  it('should_not_change_progress_when_merging_with_empty', () => {
    // Arrange
    const local = progress(1500, level(1, 3, 1200, completed), level(2, 1, 400));

    // Act
    const merged = mergeProgress(local, emptyProgress(LINES));

    // Assert
    expect(merged).toEqual(local);
  });

  it('should_return_same_result_when_merge_order_is_swapped', () => {
    // Arrange
    const a = progress(900, level(1, 3, 500), level(3, 0, 50));
    const b = progress(1100, level(1, 1, 900, completed), level(2, 2, 700));

    // Act
    const ab = mergeProgress(a, b);
    const ba = mergeProgress(b, a);

    // Assert
    expect(ab).toEqual(ba);
  });

  it('should_not_change_result_when_merge_is_applied_twice', () => {
    // Arrange
    const a = progress(900, level(1, 3, 500));
    const b = progress(1100, level(1, 1, 900, completed), level(2, 2, 700));
    const once = mergeProgress(a, b);

    // Act
    const twice = mergeProgress(once, b);

    // Assert
    expect(twice).toEqual(once);
  });

  it('should_throw_when_merging_progress_of_different_games', () => {
    // Arrange
    const lines = progress(100);
    const fit = emptyProgress('hexa-fit');

    // Act
    const merge = () => mergeProgress(lines, fit);

    // Assert
    expect(merge).toThrow(ProgressMismatchError);
  });
});

describe('levelState', () => {
  it('should_unlock_first_level_when_player_has_no_progress', () => {
    // Arrange
    const empty = emptyProgress(LINES);

    // Act
    const state = levelState(empty, 1);

    // Assert
    expect(state).toBe(LevelState.Unlocked);
  });

  it('should_unlock_next_level_when_previous_level_is_completed', () => {
    // Arrange
    const played = progress(0, level(1, 2, 300, completed));

    // Act
    const state = levelState(played, 2);

    // Assert
    expect(state).toBe(LevelState.Unlocked);
  });

  it('should_keep_next_level_locked_when_previous_level_is_played_but_not_completed', () => {
    // Arrange
    const played = progress(0, level(1, 0, 50));

    // Act
    const state = levelState(played, 2);

    // Assert
    expect(state).toBe(LevelState.Locked);
  });

  it('should_return_the_record_state_when_level_has_been_played', () => {
    // Arrange
    const played = progress(0, level(1, 3, 900, completed));

    // Act
    const state = levelState(played, 1);

    // Assert
    expect(state).toBe(LevelState.Completed);
  });
});
