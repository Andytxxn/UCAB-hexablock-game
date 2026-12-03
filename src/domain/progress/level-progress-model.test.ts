import { FixtureStats, levelProgress, levelRecord } from '../../../tests/fakes/progress-fixtures';
import { LevelProgressModel } from './level-progress-model';
import { LevelState } from './level-state';

const FIT = 'hexa-fit';

const completed = LevelState.Completed;

const model = () => new LevelProgressModel<FixtureStats>();

const numbersOf = (records: readonly FixtureStats[]) => records.map(({ number }) => number);

describe('LevelProgressModel', () => {
  it('should_have_no_levels_in_the_game_when_the_player_has_never_played', () => {
    // Arrange
    const levels = model();

    // Act
    const progress = levels.empty(FIT);

    // Assert
    expect(progress).toEqual({ gameId: FIT, levels: [] });
  });

  it('should_add_the_result_when_the_level_was_never_played', () => {
    // Arrange
    const played = levelRecord(1, 2, 300, completed);

    // Act
    const progress = model().record(levelProgress(FIT), played);

    // Assert
    expect(progress).toEqual(levelProgress(FIT, played));
  });

  it('should_keep_levels_sorted_by_number_when_a_lower_level_is_recorded_later', () => {
    // Arrange
    const progress = levelProgress(FIT, levelRecord(1, 2, 300, completed), levelRecord(3, 1, 100));

    // Act
    const next = model().record(progress, levelRecord(2, 1, 200, completed));

    // Assert
    expect(numbersOf(next.levels)).toEqual([1, 2, 3]);
  });

  it('should_replace_the_record_when_the_result_is_better', () => {
    // Arrange
    const better = levelRecord(1, 3, 900, completed);

    // Act
    const progress = model().record(levelProgress(FIT, levelRecord(1, 2, 300, completed)), better);

    // Assert
    expect(progress.levels).toEqual([better]);
  });

  it('should_keep_the_record_when_the_result_is_not_better', () => {
    // Arrange
    const best = levelRecord(1, 2, 300, completed);

    // Act
    const progress = model().record(levelProgress(FIT, best), levelRecord(1, 1, 900, completed));

    // Assert
    expect(progress.levels).toEqual([best]);
  });
});
