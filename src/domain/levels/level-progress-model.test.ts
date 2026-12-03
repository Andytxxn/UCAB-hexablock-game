import { FixtureStats, levelRecord } from '../../../tests/fakes/progress-fixtures';
import { CompletionFirstOrder } from './completion-first-order';
import { ILevelRecordOrder } from './level-record-order';
import { LevelProgressModel } from './level-progress-model';
import { LevelState } from './level-state';

const completed = LevelState.Completed;

const model = () => new LevelProgressModel<FixtureStats>(new CompletionFirstOrder());

const numbersOf = (records: readonly FixtureStats[]) => records.map(({ number }) => number);

describe('LevelProgressModel', () => {
  it('should_have_no_levels_when_the_player_has_never_played', () => {
    // Arrange
    const levels = model();

    // Act
    const progress = levels.empty();

    // Assert
    expect(progress.levels).toEqual([]);
  });

  it('should_add_the_result_when_the_level_was_never_played', () => {
    // Arrange
    const played = levelRecord(1, 2, 300, completed);

    // Act
    const progress = model().record({ levels: [] }, played);

    // Assert
    expect(progress.levels).toEqual([played]);
  });

  it('should_keep_levels_sorted_by_number_when_a_lower_level_is_recorded_later', () => {
    // Arrange
    const progress = { levels: [levelRecord(1, 2, 300, completed), levelRecord(3, 1, 100)] };

    // Act
    const next = model().record(progress, levelRecord(2, 1, 200, completed));

    // Assert
    expect(numbersOf(next.levels)).toEqual([1, 2, 3]);
  });

  it('should_replace_the_record_when_the_order_ranks_the_result_higher', () => {
    // Arrange
    const better = levelRecord(1, 3, 900, completed);

    // Act
    const progress = model().record({ levels: [levelRecord(1, 2, 300, completed)] }, better);

    // Assert
    expect(progress.levels).toEqual([better]);
  });

  it('should_keep_the_record_when_the_order_does_not_rank_the_result_higher', () => {
    // Arrange
    const best = levelRecord(1, 2, 300, completed);

    // Act
    const progress = model().record({ levels: [best] }, levelRecord(1, 3, 900));

    // Assert
    expect(progress.levels).toEqual([best]);
  });

  it('should_rank_with_the_given_order_when_the_game_uses_another_one', () => {
    // Arrange
    const latestWins: ILevelRecordOrder<FixtureStats> = { isBetter: () => true };
    const latest = levelRecord(1, 1, 50, completed);

    // Act
    const progress = new LevelProgressModel(latestWins).record(
      { levels: [levelRecord(1, 3, 900, completed)] },
      latest,
    );

    // Assert
    expect(progress.levels).toEqual([latest]);
  });
});
