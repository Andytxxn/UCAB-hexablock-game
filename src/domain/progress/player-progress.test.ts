import {
  levelRecord as level,
  playerProgress,
  progressView as view,
  recordView,
} from '../../../tests/fakes/progress-fixtures';
import { LevelNumber } from '../levels/level-number';
import { GameId } from '../shared/game-id';
import { Score } from '../shared/score';
import { LevelRecord } from './level-record';
import { LevelState } from './level-state';
import { PlayerProgress } from './player-progress';
import { InvalidProgressError, ProgressMismatchError } from './progress-errors';

const LINES = GameId.of('hexa-lines');
const completed = LevelState.Completed;

const progress = (highScore: number, ...records: LevelRecord[]) =>
  playerProgress(LINES, highScore, ...records);

describe('PlayerProgress.create', () => {
  it('should_throw_when_two_records_share_a_level', () => {
    // Arrange
    const props = {
      gameId: LINES,
      highScore: Score.of(0),
      records: [level(1, 1, 100), level(1, 3, 900)],
    };

    // Act
    const create = () => PlayerProgress.create(props);

    // Assert
    expect(create).toThrow(InvalidProgressError);
  });
});

describe('PlayerProgress.merge', () => {
  it('should_keep_highest_high_score_when_merging', () => {
    // Arrange
    const local = progress(1200);
    const remote = progress(800);

    // Act
    const merged = local.merge(remote);

    // Assert
    expect(merged.highScore.value).toBe(1200);
  });

  it('should_keep_highest_stars_and_best_score_when_level_exists_on_both_sides', () => {
    // Arrange
    const local = progress(0, level(1, 3, 500));
    const remote = progress(0, level(1, 1, 900));

    // Act
    const merged = local.merge(remote);

    // Assert
    expect(view(merged).records).toEqual([
      { number: 1, state: 'unlocked', bestStars: 3, bestScore: 900 },
    ]);
  });

  it('should_mark_level_completed_when_completed_on_either_side', () => {
    // Arrange
    const local = progress(0, level(1, 2, 300));
    const remote = progress(0, level(1, 2, 300, completed));

    // Act
    const merged = local.merge(remote);

    // Assert
    expect(merged.records[0]?.state).toBe(completed);
  });

  it('should_keep_level_when_it_exists_on_only_one_side', () => {
    // Arrange
    const local = progress(0, level(1, 3, 1200, completed));
    const remote = progress(0, level(2, 1, 400));

    // Act
    const merged = local.merge(remote);

    // Assert
    expect(view(merged).records).toEqual([
      { number: 1, state: 'completed', bestStars: 3, bestScore: 1200 },
      { number: 2, state: 'unlocked', bestStars: 1, bestScore: 400 },
    ]);
  });

  it('should_not_change_progress_when_merging_with_empty', () => {
    // Arrange
    const local = progress(1500, level(1, 3, 1200, completed), level(2, 1, 400));

    // Act
    const merged = local.merge(PlayerProgress.empty(LINES));

    // Assert
    expect(view(merged)).toEqual(view(local));
  });

  it('should_return_same_result_when_merge_order_is_swapped', () => {
    // Arrange
    const a = progress(900, level(1, 3, 500), level(3, 0, 50));
    const b = progress(1100, level(1, 1, 900, completed), level(2, 2, 700));

    // Act
    const ab = a.merge(b);
    const ba = b.merge(a);

    // Assert
    expect(view(ab)).toEqual(view(ba));
  });

  it('should_not_change_result_when_merge_is_applied_twice', () => {
    // Arrange
    const a = progress(900, level(1, 3, 500));
    const b = progress(1100, level(1, 1, 900, completed), level(2, 2, 700));
    const once = a.merge(b);

    // Act
    const twice = once.merge(b);

    // Assert
    expect(view(twice)).toEqual(view(once));
  });

  it('should_throw_when_merging_progress_of_different_games', () => {
    // Arrange
    const lines = progress(100);
    const fit = PlayerProgress.empty(GameId.of('hexa-fit'));

    // Act
    const merge = () => lines.merge(fit);

    // Assert
    expect(merge).toThrow(ProgressMismatchError);
  });
});

describe('PlayerProgress.recordFor', () => {
  it('should_return_record_when_level_has_been_played', () => {
    // Arrange
    const played = progress(0, level(1, 3, 1200, completed), level(2, 1, 400));

    // Act
    const record = played.recordFor(LevelNumber.of(2));

    // Assert
    expect(record && recordView(record)).toEqual({
      number: 2,
      state: 'unlocked',
      bestStars: 1,
      bestScore: 400,
    });
  });

  it('should_return_null_when_level_has_no_record', () => {
    // Arrange
    const played = progress(0, level(1, 3, 1200, completed));

    // Act
    const record = played.recordFor(LevelNumber.of(2));

    // Assert
    expect(record).toBeNull();
  });
});

describe('PlayerProgress.stateOf', () => {
  it('should_unlock_first_level_when_player_has_no_progress', () => {
    // Arrange
    const empty = PlayerProgress.empty(LINES);

    // Act
    const state = empty.stateOf(LevelNumber.of(1));

    // Assert
    expect(state).toBe(LevelState.Unlocked);
  });

  it('should_unlock_next_level_when_previous_level_is_completed', () => {
    // Arrange
    const played = progress(0, level(1, 2, 300, completed));

    // Act
    const state = played.stateOf(LevelNumber.of(2));

    // Assert
    expect(state).toBe(LevelState.Unlocked);
  });

  it('should_keep_next_level_locked_when_previous_level_is_played_but_not_completed', () => {
    // Arrange
    const played = progress(0, level(1, 0, 50));

    // Act
    const state = played.stateOf(LevelNumber.of(2));

    // Assert
    expect(state).toBe(LevelState.Locked);
  });

  it('should_return_the_record_state_when_level_has_been_played', () => {
    // Arrange
    const played = progress(0, level(1, 3, 900, completed));

    // Act
    const state = played.stateOf(LevelNumber.of(1));

    // Assert
    expect(state).toBe(LevelState.Completed);
  });
});
