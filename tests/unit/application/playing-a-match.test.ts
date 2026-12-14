import { MatchTestAPI } from '@tests/support/api/match-test-api';

describe('Playing a match through the use cases, with the fake variant (FUN-03, FUN-08)', () => {
  it('should_start_a_new_match_of_the_game_when_no_level_is_given', async () => {
    // Arrange
    const match = new MatchTestAPI().givenTheBoardStartsAt(5);

    // Act
    await match.whenThePlayerStartsAMatch();

    // Assert
    match.thenTheBoardShows(5).thenTheScoreIs(0);
  });

  it('should_start_the_match_of_the_level_when_a_level_is_given', async () => {
    // Arrange
    const match = new MatchTestAPI().givenTheBoardStartsAt(5);

    // Act
    await match.whenThePlayerStartsLevel(3);

    // Assert: the match of a level of the fake variant starts at the level's number
    match.thenTheBoardShows(3).thenTheScoreIs(0);
  });

  it('should_announce_the_events_of_the_match_to_the_app_when_a_move_is_played', async () => {
    // Arrange
    const match = new MatchTestAPI();

    // Act
    await match.whenThePlayerPlaysAMoveWorth(3);

    // Assert
    match.thenTheAppHearsPointsAdded(3);
  });

  it('should_play_the_move_and_update_the_score_when_the_move_is_valid', async () => {
    // Arrange
    const match = new MatchTestAPI().givenTheBoardStartsAt(5);

    // Act
    await match.whenThePlayerPlaysAMoveWorth(3);

    // Assert
    match.thenTheMoveIsAccepted().thenTheBoardShows(8).thenTheScoreIs(3);
  });

  it('should_reject_the_move_and_keep_the_match_when_the_move_is_invalid', async () => {
    // Arrange
    const match = new MatchTestAPI().givenTheBoardStartsAt(5).givenThePlayerHasPlayedMovesWorth(3);

    // Act
    await match.whenThePlayerPlaysAnInvalidMove();

    // Assert
    match.thenTheMoveIsRejected().thenTheBoardShows(8).thenTheScoreIs(3);
  });

  it('should_take_back_the_last_move_when_the_player_undoes', async () => {
    // Arrange
    const match = new MatchTestAPI()
      .givenTheBoardStartsAt(5)
      .givenThePlayerHasPlayedMovesWorth(3, 4);

    // Act
    await match.whenThePlayerUndoes();

    // Assert
    match.thenTheBoardShows(8).thenTheScoreIs(3);
  });

  it('should_leave_the_match_unchanged_when_the_game_has_no_undo', async () => {
    // Arrange
    const match = new MatchTestAPI().givenTheGameHasNoUndo().givenThePlayerHasPlayedMovesWorth(3);

    // Act
    await match.whenThePlayerUndoes();

    // Assert
    match.thenTheBoardShows(3).thenTheScoreIs(3);
  });

  it('should_play_the_move_again_when_the_player_redoes', async () => {
    // Arrange
    const match = new MatchTestAPI()
      .givenTheBoardStartsAt(5)
      .givenThePlayerHasPlayedMovesWorth(3)
      .givenThePlayerHasUndone();

    // Act
    await match.whenThePlayerRedoes();

    // Assert
    match.thenTheBoardShows(8).thenTheScoreIs(3);
  });
});
