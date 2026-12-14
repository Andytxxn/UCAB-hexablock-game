import { HexaLinesTestAPI } from '@tests/support/api/hexa-lines-test-api';

const CENTRE = [0, 0] as const;

describe('Hexa Lines (LIN-01 to LIN-08, FUN-04, FUN-06, ENG-09)', () => {
  it('should_start_on_an_empty_board_of_radius_4_with_a_tray_of_3_pieces_when_the_match_starts', () => {
    // Arrange
    const game = new HexaLinesTestAPI();

    // Act
    game.whenTheMatchStarts();

    // Assert: a hexagon of radius 4 has 61 cells
    game.thenTheBoardHasCells(61).thenTheBoardIsEmpty().thenTheTrayOffers(3);
  });

  it('should_offer_only_pieces_of_1_to_5_cells_when_trays_are_dealt', () => {
    // Arrange
    const game = new HexaLinesTestAPI();

    // Act
    game.whenTraysAreDealtIn(40);

    // Assert
    game.thenEveryPieceDealtHasBetween(1, 5);
  });

  it('should_deal_the_same_trays_when_the_match_starts_from_the_same_seed', () => {
    // Arrange
    const game = new HexaLinesTestAPI().givenTheSeed(7);

    // Act
    game.whenTheMatchStarts();

    // Assert
    game.thenTheTrayIsTheOneOfAnotherMatchFromTheSameSeed();
  });

  it('should_fill_the_cells_of_the_piece_and_empty_its_slot_when_the_piece_fits', () => {
    // Arrange
    const game = new HexaLinesTestAPI().givenTheTrayOffers('single', 'bar of 2', 'bar of 3');

    // Act
    game.whenThePlayerPlacesPiece(1, CENTRE);

    // Assert
    game.thenTheMoveIsAccepted().thenTheFilledCellsAre([0, 0], [1, 0]).thenTheTrayOffers(2);
  });

  it.each([
    { reason: 'overlaps_a_filled_cell', offers: ['bar of 2', 'single', 'single'], cell: CENTRE },
    { reason: 'sticks_out_of_the_board', offers: ['bar of 2', 'single', 'single'], cell: [2, 0] },
    { reason: 'comes_from_a_used_slot', offers: ['used', 'single', 'single'], cell: CENTRE },
  ] as const)('should_reject_the_move_when_the_piece_$reason', ({ offers, cell }) => {
    // Arrange
    const game = new HexaLinesTestAPI()
      .givenTheseCellsAreFilled([1, 0])
      .givenTheTrayOffers(...offers);

    // Act
    game.whenThePlayerPlacesPiece(0, cell);

    // Assert
    game.thenTheMoveIsRejected().thenTheFilledCellsAre([1, 0]).thenTheScoreIs(0);
  });

  it('should_keep_the_other_pieces_in_their_slots_when_a_piece_is_used', () => {
    // Arrange
    const game = new HexaLinesTestAPI().givenTheTrayOffers('single', 'bar of 2', 'bar of 3');

    // Act
    game.whenThePlayerPlacesPiece(0, CENTRE);

    // Assert
    game.thenTheTrayShows('used', 'bar of 2', 'bar of 3');
  });

  it('should_deal_a_new_tray_when_the_last_piece_is_used', () => {
    // Arrange
    const game = new HexaLinesTestAPI().givenTheTrayOffers('used', 'used', 'single');

    // Act
    game.whenThePlayerPlacesPiece(2, CENTRE);

    // Assert
    game.thenTheTrayOffers(3);
  });

  it.each(['east', 'north-east', 'north-west'] as const)(
    'should_clear_the_line_when_the_piece_completes_it_on_the_%s_axis',
    (axis) => {
      // Arrange
      const game = new HexaLinesTestAPI().givenLinesMissOnlyTheCentre(axis);

      // Act
      game.whenThePlayerPlacesPiece(0, CENTRE);

      // Assert
      game.thenLinesClearedAre(1).thenTheBoardIsEmpty();
    },
  );

  it('should_clear_three_lines_when_piece_completes_all_axes', () => {
    // Arrange
    const game = new HexaLinesTestAPI().givenThreeLinesMissOnlyTheCentre();

    // Act
    game.whenThePlayerPlacesPiece(0, CENTRE);

    // Assert: 1 cell + 10 per line x 3 lines x 3 lines x streak 1
    game.thenLinesClearedAre(3).thenTheBoardIsEmpty().thenTheScoreIs(91);
  });

  it('should_announce_the_colour_of_the_piece_and_the_cells_it_covers_when_a_piece_is_placed', () => {
    // Arrange: the pieces of the tray are color1
    const game = new HexaLinesTestAPI().givenTheTrayOffers('single', 'bar of 2', 'bar of 3');

    // Act
    game.whenThePlayerPlacesPiece(1, CENTRE);

    // Assert
    game.thenThePieceAnnouncedIs('color1', [0, 0], [1, 0]);
  });

  it('should_announce_every_emptied_cell_once_when_the_lines_cleared_cross', () => {
    // Arrange: three lines of 5 cells that share the centre
    const game = new HexaLinesTestAPI().givenThreeLinesMissOnlyTheCentre();

    // Act
    game.whenThePlayerPlacesPiece(0, CENTRE);

    // Assert
    game.thenTheCellsAnnouncedAsEmptiedAre(13);
  });

  it('should_clear_nothing_when_the_piece_completes_no_line', () => {
    // Arrange
    const game = new HexaLinesTestAPI().givenTheseCellsAreFilled([-2, 0], [-1, 0]);

    // Act
    game.whenThePlayerPlacesPiece(0, CENTRE);

    // Assert
    game.thenNoLineIsCleared().thenTheFilledCellsAre([-2, 0], [-1, 0], [0, 0]);
  });

  it('should_lose_when_no_piece_left_in_the_tray_fits', () => {
    // Arrange: a board of radius 1 is 3 cells wide, so a bar of 5 never fits
    const game = new HexaLinesTestAPI()
      .givenAnEmptyBoardOfRadius(1)
      .givenTheTrayOffers('single', 'bar of 5', 'used');

    // Act
    game.whenThePlayerPlacesPiece(0, CENTRE);

    // Assert
    game.thenTheMatchIsLost();
  });

  it('should_go_on_when_a_piece_of_the_tray_still_fits', () => {
    // Arrange
    const game = new HexaLinesTestAPI()
      .givenAnEmptyBoardOfRadius(1)
      .givenTheTrayOffers('single', 'bar of 5', 'bar of 2');

    // Act
    game.whenThePlayerPlacesPiece(0, CENTRE);

    // Assert
    game.thenTheMatchGoesOn();
  });

  it('should_have_nothing_to_undo_when_a_piece_was_placed', () => {
    // Arrange
    const game = new HexaLinesTestAPI();

    // Act
    game.whenThePlayerPlacesPiece(0, CENTRE);

    // Assert
    game.thenTheMoveIsAccepted().thenThereIsNothingToUndo();
  });

  it('should_score_one_point_per_cell_when_a_piece_is_placed', () => {
    // Arrange
    const game = new HexaLinesTestAPI().givenTheTrayOffers('bar of 3');

    // Act
    game.whenThePlayerPlacesPiece(0, CENTRE);

    // Assert
    game.thenTheScoreIs(3);
  });

  it('should_add_the_line_bonus_when_a_line_is_cleared', () => {
    // Arrange
    const game = new HexaLinesTestAPI().givenLinesMissOnlyTheCentre('east');

    // Act
    game.whenThePlayerPlacesPiece(0, CENTRE);

    // Assert: 1 cell + 10 for the line
    game.thenTheScoreIs(11);
  });

  it('should_multiply_the_bonus_by_the_lines_squared_when_several_lines_are_cleared_at_once', () => {
    // Arrange
    const game = new HexaLinesTestAPI().givenLinesMissOnlyTheCentre('east', 'north-west');

    // Act
    game.whenThePlayerPlacesPiece(0, CENTRE);

    // Assert: 1 cell + 10 per line x 2 lines x 2 lines
    game.thenTheScoreIs(41);
  });

  it('should_multiply_the_bonus_by_the_streak_when_consecutive_turns_clear_lines', () => {
    // Arrange: the line below the centre misses only [0, 1]; the first clear scores 1 + 10
    const game = new HexaLinesTestAPI()
      .givenLinesMissOnlyTheCentre('east')
      .givenTheseCellsAreFilled([-2, 1], [-1, 1], [1, 1])
      .givenThePlayerHasPlacedPiece(0, CENTRE);

    // Act
    game.whenThePlayerPlacesPiece(1, [0, 1]);

    // Assert: 11 + 1 cell + 10 for the line x streak 2
    game.thenLinesClearedAre(1).thenTheScoreIs(32);
  });

  it('should_end_the_streak_when_a_turn_clears_nothing', () => {
    // Arrange: a clear (1 + 10), then a piece that clears nothing (1)
    const game = new HexaLinesTestAPI()
      .givenLinesMissOnlyTheCentre('east')
      .givenTheseCellsAreFilled([-2, 1], [-1, 1], [1, 1])
      .givenThePlayerHasPlacedPiece(0, CENTRE)
      .givenThePlayerHasPlacedPiece(1, [0, -2]);

    // Act
    game.whenThePlayerPlacesPiece(2, [0, 1]);

    // Assert: 12 + 1 cell + 10 for the line x streak 1
    game.thenTheScoreIs(23);
  });

  it('should_apply_the_streak_multiplier_when_the_game_is_configured_with_one', () => {
    // Arrange
    const game = new HexaLinesTestAPI()
      .givenAStreakMultiplierOf(2)
      .givenLinesMissOnlyTheCentre('east');

    // Act
    game.whenThePlayerPlacesPiece(0, CENTRE);

    // Assert: 1 cell + 10 for the line x streak 1 x multiplier 2
    game.thenTheScoreIs(21);
  });

  // prettier-ignore
  it.each([
    { name: 'should_be_the_better_match_when_scoring_50_against_30', score: 50, other: 30, verdict: 'better' },
    { name: 'should_not_be_the_better_match_when_scoring_30_against_50', score: 30, other: 50, verdict: 'not better' },
    { name: 'should_not_be_the_better_match_when_scoring_50_against_50', score: 50, other: 50, verdict: 'not better' },
  ] as const)('$name', ({ score, other, verdict }) => {
    // Arrange
    const game = new HexaLinesTestAPI();

    // Act
    game.whenAMatchScoringIsComparedWithAnother(score, other);

    // Assert
    game.thenTheMatchIs(verdict);
  });
});
