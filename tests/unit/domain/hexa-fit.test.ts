import { HexaFitTestAPI } from '@tests/support/api/hexa-fit-test-api';

/*
 * The level of these tests, unless one says otherwise: a figure of 5 cells and two pieces, with a par of
 * 2 moves and 60 seconds. Piece a is a bar of 2 that fits on [0, 0]; piece b is a bent piece of 3 that
 * fits on [0, 1].
 */
describe('Hexa Fit (FIT-01 to FIT-06, FUN-06, FUN-08)', () => {
  it('should_start_on_the_empty_figure_with_every_piece_on_offer_when_the_level_starts', () => {
    // Arrange
    const game = new HexaFitTestAPI();

    // Act
    game.whenTheMatchStarts();

    // Assert
    game.thenTheFigureIsEmpty().thenThePiecesOnOfferAre('a', 'b');
  });

  it('should_refuse_to_start_when_no_level_is_given', () => {
    // Arrange
    const game = new HexaFitTestAPI().givenNoLevel();

    // Act
    game.whenTheMatchStarts();

    // Assert
    game.thenTheMatchRefusesToStart();
  });

  it.each([
    { reason: 'the_number_is_below_1' },
    { reason: 'the_figure_repeats_a_cell' },
    { reason: 'the_figure_is_in_two_parts' },
    { reason: 'the_pieces_cover_less_than_the_figure' },
    { reason: 'two_pieces_share_an_id' },
    { reason: 'a_piece_is_in_two_parts' },
    { reason: 'the_par_is_fewer_moves_than_pieces' },
    { reason: 'the_par_has_no_time' },
  ] as const)('should_reject_the_level_when_$reason', ({ reason }) => {
    // Arrange
    const game = new HexaFitTestAPI();

    // Act
    game.whenALevelIsDefinedWhere(reason);

    // Assert
    game.thenTheLevelIsRejectedFor(reason);
  });

  it('should_cover_the_cells_when_the_piece_fits_inside_the_figure', () => {
    // Arrange
    const game = new HexaFitTestAPI();

    // Act
    game.whenThePlayerPlaces('a', [0, 0]);

    // Assert
    game.thenTheMoveIsAccepted().thenPieceCovers('a', [0, 0], [1, 0]).thenThePiecesOnOfferAre('b');
  });

  it.each([
    { reason: 'sticks_out_of_the_figure', piece: 'b', cell: [1, 1] },
    { reason: 'overlaps_another_piece', piece: 'b', cell: [0, 0] },
    { reason: 'is_already_on_the_board', piece: 'a', cell: [0, 1] },
    { reason: 'is_not_in_the_level', piece: 'z', cell: [0, 1] },
  ] as const)('should_reject_placing_when_the_piece_$reason', ({ piece, cell }) => {
    // Arrange
    const game = new HexaFitTestAPI().givenThePlayerHasPlaced('a', [0, 0]);

    // Act
    game.whenThePlayerPlaces(piece, cell);

    // Assert
    game.thenTheMoveIsRejected().thenPieceCovers('a', [0, 0], [1, 0]).thenThePiecesOnOfferAre('b');
  });

  it('should_free_the_cells_and_offer_the_piece_again_when_it_is_removed', () => {
    // Arrange
    const game = new HexaFitTestAPI().givenThePlayerHasPlaced('a', [0, 0]);

    // Act
    game.whenThePlayerRemoves('a');

    // Assert
    game.thenTheMoveIsAccepted().thenTheFigureIsEmpty().thenThePiecesOnOfferAre('a', 'b');
  });

  it('should_reject_removing_when_the_piece_is_not_on_the_board', () => {
    // Arrange
    const game = new HexaFitTestAPI();

    // Act
    game.whenThePlayerRemoves('a');

    // Assert
    game.thenTheMoveIsRejected();
  });

  it('should_turn_the_piece_60_degrees_when_it_is_rotated', () => {
    // Arrange
    const game = new HexaFitTestAPI();

    // Act
    game.whenThePlayerRotates('a');

    // Assert: the bar ran east, now it runs south-west
    game.thenTheMoveIsAccepted().thenTheShapeOfPieceIs('a', [0, 0], [-1, 1]);
  });

  it('should_be_back_in_its_first_orientation_when_the_piece_is_rotated_six_times', () => {
    // Arrange
    const game = new HexaFitTestAPI().givenThePlayerHasRotated('b', 5);

    // Act
    game.whenThePlayerRotates('b');

    // Assert
    game.thenTheShapeOfPieceIs('b', [0, 0], [1, 0], [1, 1]);
  });

  it('should_fit_when_the_piece_is_rotated_into_the_orientation_the_figure_needs', () => {
    // Arrange
    const game = new HexaFitTestAPI()
      .givenALevelWhoseOnlyPieceMustBeTurnedTwice()
      .givenThePlayerHasRotated('a', 2);

    // Act
    game.whenThePlayerPlaces('a', [0, 0]);

    // Assert
    game.thenTheMoveIsAccepted().thenPieceCovers('a', [0, 0], [0, 1]);
  });

  it('should_reject_rotating_when_the_piece_is_on_the_board', () => {
    // Arrange
    const game = new HexaFitTestAPI().givenThePlayerHasPlaced('a', [0, 0]);

    // Act
    game.whenThePlayerRotates('a');

    // Assert
    game.thenTheMoveIsRejected().thenPieceCovers('a', [0, 0], [1, 0]);
  });

  it('should_win_when_the_figure_is_completely_covered', () => {
    // Arrange
    const game = new HexaFitTestAPI().givenThePlayerHasPlaced('a', [0, 0]);

    // Act
    game.whenThePlayerPlaces('b', [0, 1]);

    // Assert
    game.thenTheMatchIsWon();
  });

  it('should_go_on_when_the_figure_is_not_covered_even_if_no_piece_fits', () => {
    // Arrange
    const game = new HexaFitTestAPI();

    // Act: with a here, b fits nowhere however it is turned
    game.whenThePlayerPlaces('a', [0, 1]);

    // Assert
    game.thenTheMoveIsAccepted().thenTheMatchGoesOn();
  });

  it('should_undo_every_move_back_to_the_start_when_the_player_keeps_undoing', () => {
    // Arrange
    const game = new HexaFitTestAPI()
      .givenThePlayerHasRotated('b')
      .givenThePlayerHasPlaced('a', [0, 0])
      .givenThePlayerHasRemoved('a')
      .givenThePlayerHasUndone(2);

    // Act
    game.whenThePlayerUndoes();

    // Assert
    game
      .thenTheFigureIsEmpty()
      .thenTheShapeOfPieceIs('b', [0, 0], [1, 0], [1, 1])
      .thenThereIsNothingToUndo();
  });

  it('should_keep_the_undone_moves_in_the_count_when_the_player_undoes', () => {
    // Arrange
    const game = new HexaFitTestAPI()
      .givenThePlayerHasPlaced('a', [0, 0])
      .givenThePlayerHasRemoved('a');

    // Act
    game.whenThePlayerUndoes();

    // Assert
    game.thenPieceCovers('a', [0, 0], [1, 0]).thenTheMovesAre(2);
  });

  it('should_place_the_piece_again_when_the_undone_move_is_redone', () => {
    // Arrange
    const game = new HexaFitTestAPI()
      .givenThePlayerHasPlaced('a', [0, 0])
      .givenThePlayerHasUndone();

    // Act
    game.whenThePlayerRedoes();

    // Assert
    game.thenPieceCovers('a', [0, 0], [1, 0]).thenTheMovesAre(1);
  });

  it('should_count_every_move_and_score_nothing_when_the_figure_is_not_covered', () => {
    // Arrange
    const game = new HexaFitTestAPI()
      .givenThePlayerHasRotated('b')
      .givenThePlayerHasPlaced('a', [0, 0]);

    // Act
    game.whenThePlayerRemoves('a');

    // Assert
    game.thenTheMovesAre(3).thenTheScoreIs(0).thenTheStarsAre(0);
  });

  // prettier-ignore
  it.each([
    { name: 'should_give_three_stars_when_the_level_is_completed_within_both_pars', detours: 0, seconds: 30, earned: 3 },
    { name: 'should_give_two_stars_when_the_level_is_completed_meeting_one_par', detours: 0, seconds: 90, earned: 2 },
    { name: 'should_give_one_star_when_the_level_is_completed_past_both_pars', detours: 1, seconds: 90, earned: 1 },
  ])('$name', ({ detours, seconds, earned }) => {
    // Arrange: the par is 2 moves and 60 seconds; each detour is 2 moves more
    const game = new HexaFitTestAPI()
      .givenTheMatchTakesSeconds(seconds)
      .givenThePlayerHasPlacedAndRemoved('a', [0, 0], detours)
      .givenThePlayerHasPlaced('a', [0, 0]);

    // Act
    game.whenThePlayerPlaces('b', [0, 1]);

    // Assert
    game.thenTheStarsAre(earned);
  });

  it('should_complete_the_level_with_its_stars_and_score_when_the_figure_is_covered', () => {
    // Arrange: the par is 2 moves and 60 seconds
    const game = new HexaFitTestAPI()
      .givenTheMatchTakesSeconds(30)
      .givenThePlayerHasPlaced('a', [0, 0]);

    // Act
    game.whenThePlayerPlaces('b', [0, 1]);

    // Assert: 1000 x 3 stars + 500 x (1 - 2 / 4 moves) + 499 x (1 - 30 / 120 seconds), rounded
    game.thenTheLevelIsCompleted().thenTheStarsAre(3).thenTheMovesAre(2).thenTheScoreIs(3624);
  });

  it('should_keep_a_zero_score_when_the_match_is_left_unfinished', () => {
    // Arrange
    const game = new HexaFitTestAPI()
      .givenTheMatchTakesSeconds(30)
      .givenThePlayerHasPlaced('a', [0, 0]);

    // Act
    game.whenThePlayerLeavesTheMatch();

    // Assert
    game.thenTheLevelIsNotCompleted().thenTheScoreIs(0).thenTheSecondsPlayedAre(30);
  });

  it.each([
    {
      name: 'should_be_the_better_result_when_it_has_more_stars',
      result: { stars: 3, score: 3100 },
      other: { stars: 2, score: 2900 },
      verdict: 'better',
    },
    {
      name: 'should_be_the_better_result_when_it_has_the_same_stars_and_a_higher_score',
      result: { stars: 3, score: 3600 },
      other: { stars: 3, score: 3100 },
      verdict: 'better',
    },
    {
      name: 'should_not_be_the_better_result_when_both_are_tied',
      result: { stars: 3, score: 3100 },
      other: { stars: 3, score: 3100 },
      verdict: 'not better',
    },
  ] as const)('$name', ({ result, other, verdict }) => {
    // Arrange
    const game = new HexaFitTestAPI();

    // Act
    game.whenAResultIsComparedWithAnother(result, other);

    // Assert
    game.thenTheResultIs(verdict);
  });
});
