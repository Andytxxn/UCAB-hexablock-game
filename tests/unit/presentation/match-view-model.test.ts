import { MatchViewModelTestAPI } from '@tests/support/api/match-view-model-test-api';

describe('Match view model, with the fake variant (FUN-03, FUN-04, FUN-07, FUN-09)', () => {
  it('should_show_the_new_board_when_the_player_makes_a_move', async () => {
    // Arrange
    const screen = new MatchViewModelTestAPI().givenTheBoardStartsAt(5);

    // Act
    await screen.whenThePlayerMakesAMoveWorth(3);

    // Assert
    screen.thenTheBoardShows(8).thenTheScoreShownIs(3);
  });

  it('should_show_the_film_of_the_turn_from_the_board_before_it_when_the_player_makes_a_move', async () => {
    // Arrange
    const screen = new MatchViewModelTestAPI().givenTheBoardStartsAt(5);

    // Act
    await screen.whenThePlayerMakesAMoveWorth(3);

    // Assert
    screen.thenTheFilmOfTheTurnShows(5);
  });

  it('should_show_no_film_when_the_player_undoes_the_move', async () => {
    // Arrange
    const screen = new MatchViewModelTestAPI()
      .givenTheBoardStartsAt(5)
      .givenThePlayerHasMadeMovesWorth(3);

    // Act
    await screen.whenThePlayerUndoes();

    // Assert
    screen.thenThereIsNoFilmToShow().thenTheBoardShows(5);
  });

  it('should_show_the_best_score_on_record_when_the_game_was_played_before', async () => {
    // Arrange
    const screen = new MatchViewModelTestAPI().givenTheBestMatchOnRecordScored(40);

    // Act
    await screen.whenThePlayerMakesAMoveWorth(3);

    // Assert
    screen.thenTheBestShownIs('40');
  });

  it('should_show_a_dash_as_the_best_score_when_the_game_was_never_played', async () => {
    // Arrange
    const screen = new MatchViewModelTestAPI();

    // Act
    await screen.whenThePlayerMakesAMoveWorth(3);

    // Assert
    screen.thenTheBestShownIs('–');
  });

  it('should_show_the_score_of_the_match_as_the_best_when_the_match_ends_above_the_record', async () => {
    // Arrange
    const screen = new MatchViewModelTestAPI()
      .givenTheBestMatchOnRecordScored(5)
      .givenThePlayerHasMadeMovesWorth(8);

    // Act
    await screen.whenThePlayerMakesTheWinningMove();

    // Assert
    screen.thenTheBestShownIs('8');
  });

  it('should_show_the_same_board_when_the_gesture_is_not_a_move', async () => {
    // Arrange
    const screen = new MatchViewModelTestAPI()
      .givenTheBoardStartsAt(5)
      .givenThePlayerHasMadeMovesWorth(3);

    // Act
    await screen.whenThePlayerMakesAGestureThatIsNoMove();

    // Assert
    screen.thenTheBoardShows(8).thenTheScoreShownIs(3).thenTheMatchIsReportedAs('playing');
  });

  it('should_report_the_match_won_when_the_move_wins', async () => {
    // Arrange
    const screen = new MatchViewModelTestAPI();

    // Act
    await screen.whenThePlayerMakesTheWinningMove();

    // Assert
    screen.thenTheMatchIsReportedAs('won');
  });

  it('should_report_the_match_lost_when_the_move_loses', async () => {
    // Arrange
    const screen = new MatchViewModelTestAPI();

    // Act
    await screen.whenThePlayerMakesTheLosingMove();

    // Assert
    screen.thenTheMatchIsReportedAs('lost');
  });

  it('should_save_the_progress_once_with_the_final_score_when_the_match_ends', async () => {
    // Arrange
    const screen = new MatchViewModelTestAPI().givenThePlayerHasMadeMovesWorth(3, 4);

    // Act
    await screen.whenThePlayerMakesTheWinningMove();

    // Assert
    screen.thenTheProgressIsSavedOnceWithAScoreOf(7);
  });

  it('should_not_save_the_progress_when_the_match_goes_on', async () => {
    // Arrange
    const screen = new MatchViewModelTestAPI().givenThePlayerHasMadeMovesWorth(3);

    // Act
    await screen.whenThePlayerMakesAMoveWorth(4);

    // Assert
    screen.thenTheMatchIsReportedAs('playing').thenTheProgressIsNotSaved();
  });

  it('should_save_the_score_when_the_player_leaves_a_match_without_a_level_while_playing', async () => {
    // Arrange
    const screen = new MatchViewModelTestAPI().givenThePlayerHasMadeMovesWorth(3, 4);

    // Act
    await screen.whenThePlayerLeavesTheMatch();

    // Assert
    screen.thenLeavingSavedAScoreOf(7);
  });

  it.each(['made_no_move', 'lost_the_match'] as const)(
    'should_not_save_when_the_player_leaves_after_having_%s',
    async (what) => {
      // Arrange
      const screen = new MatchViewModelTestAPI().givenThePlayerHas(what);

      // Act
      await screen.whenThePlayerLeavesTheMatch();

      // Assert
      screen.thenLeavingSavedNothing();
    },
  );

  it('should_not_save_when_the_player_leaves_a_match_on_a_level', async () => {
    // Arrange
    const screen = new MatchViewModelTestAPI()
      .givenTheMatchIsPlayedOnALevel()
      .givenThePlayerHasMadeMovesWorth(3);

    // Act
    await screen.whenThePlayerLeavesTheMatch();

    // Assert
    screen.thenLeavingSavedNothing();
  });
});
