import { EngineTestAPI } from '@tests/support/api/engine-test-api';

describe('Generic engine, played with the fake variant (TST-03, ENG-01, ENG-04, FUN-03, FUN-08)', () => {
  it('should_start_with_the_initial_score_of_the_variant_when_the_match_starts', () => {
    // Arrange
    const match = new EngineTestAPI().givenTheBoardStartsAt(5);

    // Act
    match.whenTheMatchStarts();

    // Assert
    match.thenTheBoardShows(5).thenTheScoreIs(0);
  });

  it('should_update_the_board_and_the_score_when_a_move_is_accepted', () => {
    // Arrange
    const match = new EngineTestAPI().givenTheBoardStartsAt(5);

    // Act
    match.whenThePlayerPlaysAMoveWorth(3);

    // Assert
    match.thenTheMoveIsAccepted().thenTheBoardShows(8).thenTheScoreIs(3);
  });

  it('should_keep_the_board_and_the_score_when_a_move_is_rejected', () => {
    // Arrange
    const match = new EngineTestAPI().givenTheBoardStartsAt(5).givenThePlayerHasPlayedMovesWorth(3);

    // Act
    match.whenThePlayerPlaysAnInvalidMove();

    // Assert
    match.thenTheMoveIsRejected().thenTheBoardShows(8).thenTheScoreIs(3);
  });

  it('should_announce_what_happened_in_the_turn_when_a_move_is_accepted', () => {
    // Arrange
    const match = new EngineTestAPI();

    // Act
    match.whenThePlayerPlaysAMoveWorth(3);

    // Assert
    match.thenItAnnouncesPointsAdded(3);
  });

  it('should_announce_nothing_when_a_move_is_rejected', () => {
    // Arrange
    const match = new EngineTestAPI();

    // Act
    match.whenThePlayerPlaysAnInvalidMove();

    // Assert
    match.thenNothingIsAnnounced();
  });

  it('should_announce_the_victory_when_a_move_wins_the_match', () => {
    // Arrange
    const match = new EngineTestAPI();

    // Act
    match.whenThePlayerPlaysTheWinningMove();

    // Assert
    match.thenTheMatchIsWon();
  });

  it('should_announce_the_defeat_when_a_move_loses_the_match', () => {
    // Arrange
    const match = new EngineTestAPI();

    // Act
    match.whenThePlayerPlaysTheLosingMove();

    // Assert
    match.thenTheMatchIsLost();
  });

  it('should_reject_every_move_when_the_match_is_over', () => {
    // Arrange
    const match = new EngineTestAPI().givenThePlayerHasPlayedMovesWorth(3).givenTheMatchWas('won');

    // Act
    match.whenThePlayerPlaysAMoveWorth(4);

    // Assert
    match.thenTheMoveIsRejected().thenTheBoardShows(3).thenTheScoreIs(3);
  });

  it('should_reject_every_move_when_the_match_starts_with_no_move_left', () => {
    // Arrange
    const match = new EngineTestAPI().givenTheMatchStartsWithNoMoveLeft();

    // Act
    match.whenThePlayerPlaysAMoveWorth(3);

    // Assert
    match.thenTheMoveIsRejected().thenTheScoreIs(0);
  });

  it('should_report_the_final_result_when_the_match_is_closed', () => {
    // Arrange
    const match = new EngineTestAPI()
      .givenTheMatchLastsMilliseconds(3000)
      .givenThePlayerHasPlayedMovesWorth(3, 4);

    // Act
    match.whenTheMatchIsClosed();

    // Assert
    match.thenTheFinalResultIs({ points: 7, moves: 2, elapsedMs: 3000 });
  });

  it('should_return_to_the_board_and_score_before_the_move_when_it_is_undone', () => {
    // Arrange
    const match = new EngineTestAPI().givenTheBoardStartsAt(5).givenThePlayerHasPlayedMovesWorth(3);

    // Act
    match.whenThePlayerUndoes();

    // Assert
    match.thenTheBoardShows(5).thenTheScoreIs(0);
  });

  it('should_return_to_the_board_and_score_after_the_move_when_it_is_redone', () => {
    // Arrange
    const match = new EngineTestAPI()
      .givenTheBoardStartsAt(5)
      .givenThePlayerHasPlayedMovesWorth(3)
      .givenThePlayerHasUndone();

    // Act
    match.whenThePlayerRedoes();

    // Assert
    match.thenTheBoardShows(8).thenTheScoreIs(3);
  });

  it('should_have_nothing_to_undo_when_no_move_was_played', () => {
    // Arrange
    const match = new EngineTestAPI();

    // Act
    match.whenTheMatchStarts();

    // Assert
    match.thenThereIsNothingToUndo();
  });

  it('should_have_nothing_to_undo_when_the_only_move_was_rejected', () => {
    // Arrange
    const match = new EngineTestAPI();

    // Act
    match.whenThePlayerPlaysAnInvalidMove();

    // Assert
    match.thenThereIsNothingToUndo();
  });

  it('should_have_nothing_to_redo_when_nothing_was_undone', () => {
    // Arrange
    const match = new EngineTestAPI();

    // Act
    match.whenThePlayerPlaysAMoveWorth(3);

    // Assert
    match.thenThereIsNothingToRedo();
  });

  it('should_forget_the_redo_when_a_new_move_is_played', () => {
    // Arrange
    const match = new EngineTestAPI()
      .givenThePlayerHasPlayedMovesWorth(3)
      .givenThePlayerHasUndone();

    // Act
    match.whenThePlayerPlaysAMoveWorth(4);

    // Assert
    match.thenThereIsNothingToRedo().thenTheBoardShows(4);
  });

  it('should_undo_no_further_than_the_limit_when_the_variant_has_one', () => {
    // Arrange
    const match = new EngineTestAPI()
      .givenAnUndoLimitOf(1)
      .givenThePlayerHasPlayedMovesWorth(3, 4)
      .givenThePlayerHasUndone();

    // Act
    match.whenThePlayerUndoes();

    // Assert: only the move worth 4 came back
    match.thenTheBoardShows(3).thenTheScoreIs(3);
  });

  it('should_undo_every_move_when_the_variant_has_no_limit', () => {
    // Arrange
    const match = new EngineTestAPI()
      .givenUnlimitedUndo()
      .givenThePlayerHasPlayedMovesWorth(3, 4, 5)
      .givenThePlayerHasUndone(2);

    // Act
    match.whenThePlayerUndoes();

    // Assert
    match.thenTheBoardShows(0).thenTheScoreIs(0).thenThereIsNothingToUndo();
  });

  it('should_never_undo_when_the_variant_does_not_allow_it', () => {
    // Arrange
    const match = new EngineTestAPI().givenNoUndo().givenThePlayerHasPlayedMovesWorth(3);

    // Act
    match.whenThePlayerUndoes();

    // Assert
    match.thenTheBoardShows(3).thenTheScoreIs(3);
  });

  it.each(['won', 'lost'] as const)(
    'should_not_undo_the_last_move_when_it_%s_the_match',
    (ended) => {
      // Arrange
      const match = new EngineTestAPI()
        .givenThePlayerHasPlayedMovesWorth(3, 4)
        .givenTheMatchWas(ended);

      // Act
      match.whenThePlayerUndoes();

      // Assert
      match.thenTheBoardShows(7).thenTheScoreIs(7).thenThereIsNothingToUndo();
    },
  );
});
