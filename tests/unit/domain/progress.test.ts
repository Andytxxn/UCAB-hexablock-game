import { ProgressTestAPI } from '@tests/support/api/progress-test-api';

describe('Progress (ENG-06, FUN-02, FUN-04, FUN-09)', () => {
  it('should_have_no_high_score_when_the_player_has_never_played', () => {
    // Arrange
    const progress = new ProgressTestAPI();

    // Act
    progress.whenThePlayerOpensTheGamesForTheFirstTime();

    // Assert
    progress.thenThereIsNoHighScore();
  });

  it('should_keep_the_match_as_the_high_score_when_it_is_the_first_one', () => {
    // Arrange
    const progress = new ProgressTestAPI();

    // Act
    progress.whenAMatchEndsWithAScoreOf(30);

    // Assert
    progress.thenTheHighScoreIs(30);
  });

  it('should_replace_the_high_score_when_the_new_match_is_better', () => {
    // Arrange
    const progress = new ProgressTestAPI().givenAHighScoreOf(50);

    // Act
    progress.whenAMatchEndsWithAScoreOf(80);

    // Assert
    progress.thenTheHighScoreIs(80);
  });

  it('should_keep_the_high_score_when_the_new_match_is_not_better', () => {
    // Arrange
    const progress = new ProgressTestAPI().givenAHighScoreOf(50);

    // Act
    progress.whenAMatchEndsWithAScoreOf(30);

    // Assert
    progress.thenTheHighScoreIs(50);
  });

  it('should_have_no_level_records_when_the_player_has_never_played', () => {
    // Arrange
    const progress = new ProgressTestAPI();

    // Act
    progress.whenThePlayerOpensTheGamesForTheFirstTime();

    // Assert
    progress.thenThereAreNoLevelRecords();
  });

  it('should_add_the_record_when_the_level_is_played_for_the_first_time', () => {
    // Arrange
    const progress = new ProgressTestAPI();

    // Act
    progress.whenLevelEndsWith(1, { completed: true, score: 100 });

    // Assert
    progress.thenTheRecordOfLevelIs(1, { completed: true, score: 100 });
  });

  it('should_replace_the_record_when_the_new_result_is_better', () => {
    // Arrange
    const progress = new ProgressTestAPI().givenARecordOfLevel(1, { completed: true, score: 100 });

    // Act
    progress.whenLevelEndsWith(1, { completed: true, score: 150 });

    // Assert
    progress.thenTheRecordOfLevelIs(1, { completed: true, score: 150 }).thenTheLevelsRecordedAre(1);
  });

  it('should_keep_the_record_when_the_new_result_is_not_better', () => {
    // Arrange
    const progress = new ProgressTestAPI().givenARecordOfLevel(1, { completed: true, score: 100 });

    // Act
    progress.whenLevelEndsWith(1, { completed: true, score: 80 });

    // Assert
    progress.thenTheRecordOfLevelIs(1, { completed: true, score: 100 });
  });

  it('should_list_the_levels_by_number_when_they_were_played_in_another_order', () => {
    // Arrange
    const progress = new ProgressTestAPI().givenARecordOfLevel(3, { completed: true, score: 100 });

    // Act
    progress.whenLevelEndsWith(1, { completed: true, score: 100 });

    // Assert
    progress.thenTheLevelsRecordedAre(1, 3);
  });

  it('should_unlock_the_first_level_when_the_player_has_no_progress', () => {
    // Arrange
    const progress = new ProgressTestAPI();

    // Act
    progress.whenTheStateOfLevelIsAsked(1);

    // Assert
    progress.thenTheLevelIs('unlocked');
  });

  it('should_unlock_the_next_level_when_the_previous_one_is_completed', () => {
    // Arrange
    const progress = new ProgressTestAPI().givenARecordOfLevel(1, { completed: true, score: 100 });

    // Act
    progress.whenTheStateOfLevelIsAsked(2);

    // Assert
    progress.thenTheLevelIs('unlocked');
  });

  it('should_keep_the_next_level_locked_when_the_previous_one_was_played_but_not_completed', () => {
    // Arrange
    const progress = new ProgressTestAPI().givenARecordOfLevel(1, { completed: false, score: 40 });

    // Act
    progress.whenTheStateOfLevelIsAsked(2);

    // Assert
    progress.thenTheLevelIs('locked');
  });

  it('should_keep_the_level_completed_when_it_was_completed_before', () => {
    // Arrange
    const progress = new ProgressTestAPI().givenARecordOfLevel(1, { completed: true, score: 100 });

    // Act
    progress.whenTheStateOfLevelIsAsked(1);

    // Assert
    progress.thenTheLevelIs('completed');
  });

  it('should_give_the_high_score_as_the_result_to_beat_when_a_match_of_an_endless_game_asks', () => {
    // Arrange
    const progress = new ProgressTestAPI().givenAHighScoreOf(50);

    // Act
    progress.whenAMatchAsksForTheResultToBeat();

    // Assert
    progress.thenTheScoreToBeatIs(50);
  });

  it('should_give_the_record_of_its_own_level_as_the_result_to_beat_when_a_match_on_a_level_asks', () => {
    // Arrange
    const progress = new ProgressTestAPI()
      .givenARecordOfLevel(1, { completed: true, score: 100 })
      .givenARecordOfLevel(2, { completed: true, score: 40 });

    // Act
    progress.whenAMatchOnLevelAsksForTheResultToBeat(2);

    // Assert
    progress.thenTheScoreToBeatIs(40);
  });

  it('should_give_nothing_to_beat_when_the_level_of_the_match_was_never_played', () => {
    // Arrange
    const progress = new ProgressTestAPI().givenARecordOfLevel(1, { completed: true, score: 100 });

    // Act
    progress.whenAMatchOnLevelAsksForTheResultToBeat(2);

    // Assert
    progress.thenThereIsNothingToBeat();
  });
});
