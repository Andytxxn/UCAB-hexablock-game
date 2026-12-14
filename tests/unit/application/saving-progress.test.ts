import { StoredProgressTestAPI } from '@tests/support/api/stored-progress-test-api';

describe('Saving progress: the best match is kept on the device (FUN-04, FUN-09)', () => {
  it('should_store_the_result_of_the_match_when_the_game_was_never_played', async () => {
    // Arrange
    const progress = new StoredProgressTestAPI();

    // Act
    await progress.whenAMatchEndsWithAScoreOf(30);

    // Assert
    progress.thenTheStoredHighScoreIs(30);
  });

  it('should_replace_the_stored_best_when_the_new_match_is_better', async () => {
    // Arrange
    const progress = new StoredProgressTestAPI().givenAStoredHighScoreOf(50);

    // Act
    await progress.whenAMatchEndsWithAScoreOf(80);

    // Assert
    progress.thenTheStoredHighScoreIs(80);
  });

  it('should_keep_the_stored_best_when_the_new_match_is_not_better', async () => {
    // Arrange
    const progress = new StoredProgressTestAPI().givenAStoredHighScoreOf(50);

    // Act
    await progress.whenAMatchEndsWithAScoreOf(3);

    // Assert
    progress.thenTheStoredHighScoreIs(50);
  });

  it('should_return_exactly_the_result_it_stored_when_the_match_is_saved', async () => {
    // Arrange
    const progress = new StoredProgressTestAPI().givenTheClockKeepsRunningAfterTheMatch();

    // Act
    await progress.whenAMatchEndsWithAScoreOf(30);

    // Assert: the time of the match is read once, when it ended
    progress.thenTheResultReturnedIsTheOneStored().thenTheMatchLastedMilliseconds(1000);
  });

  it('should_give_the_stored_best_when_a_new_match_asks_for_the_best_result', async () => {
    // Arrange
    const progress = new StoredProgressTestAPI().givenAStoredHighScoreOf(40);

    // Act
    await progress.whenANewMatchAsksForTheBestResult();

    // Assert
    progress.thenTheBestResultGivenScored(40);
  });

  it('should_give_no_best_result_when_the_game_was_never_played', async () => {
    // Arrange
    const progress = new StoredProgressTestAPI();

    // Act
    await progress.whenANewMatchAsksForTheBestResult();

    // Assert
    progress.thenNoBestResultIsGiven();
  });
});
