import { MatchViewTestAPI } from '@tests/support/api/match-view-test-api';

/*
 * The Hexa Fit match of these tests has piece a in slot 0 and piece b in slot 1.
 * A stack is written as its runs from bottom to top: [1, 'color6'], [2, 'color1'] is 2 color1 tokens on 1 color6.
 */
describe('What the player sees of a match of each game (FUN-03, FUN-06)', () => {
  it('should_show_an_empty_slot_when_a_hexa_lines_piece_was_used', () => {
    // Arrange
    const screen = new MatchViewTestAPI().givenAHexaLinesMatchWhereThePieceOfSlotWasPlaced(1);

    // Act
    screen.whenTheMatchIsShown();

    // Assert
    screen.thenTheTrayShows('a piece', 'empty', 'a piece');
  });

  it('should_show_the_hollow_of_the_piece_in_its_slot_when_a_hexa_fit_piece_is_on_the_board', () => {
    // Arrange
    const screen = new MatchViewTestAPI().givenAHexaFitMatchWhereTheFirstPieceIsOnTheBoard();

    // Act
    screen.whenTheMatchIsShown();

    // Assert
    screen.thenTheTrayShows('a hollow', 'a piece');
  });

  it('should_show_the_stars_when_a_hexa_fit_level_is_completed', () => {
    // Arrange
    const screen = new MatchViewTestAPI().givenAHexaFitLevelJustCompleted();

    // Act
    screen.whenTheMatchIsShown();

    // Assert
    screen.thenTheSummaryShowsStars(3);
  });

  it('should_show_the_tokens_of_a_stack_from_bottom_to_top_when_a_hexa_sort_cell_holds_a_stack', () => {
    // Arrange
    const screen = new MatchViewTestAPI().givenAHexaSortMatchWithAStackOn(
      [1, 0],
      [1, 'color6'],
      [2, 'color1'],
    );

    // Act
    screen.whenTheMatchIsShown();

    // Assert
    screen.thenTheCellShowsTheTokens([1, 0], 'color6', 'color1', 'color1');
  });

  it('should_show_the_offered_stack_in_the_tray_when_a_hexa_sort_match_is_shown', () => {
    // Arrange
    const screen = new MatchViewTestAPI().givenAHexaSortMatchOffering([1, 'color6'], [1, 'color1']);

    // Act
    screen.whenTheMatchIsShown();

    // Assert
    screen.thenTheTrayShowsOneStackOf('color6', 'color1');
  });

  it('should_show_the_size_of_its_top_run_on_the_offered_stack_when_a_hexa_sort_match_is_shown', () => {
    // Arrange
    const screen = new MatchViewTestAPI().givenAHexaSortMatchOffering([1, 'color6'], [2, 'color1']);

    // Act
    screen.whenTheMatchIsShown();

    // Assert
    screen.thenTheOfferedStackReads('2');
  });

  it('should_show_the_tile_to_reach_when_a_hexa_merge_match_is_shown', () => {
    // Arrange
    const screen = new MatchViewTestAPI().givenAHexaMergeMatchWonByMakingThe(2048);

    // Act
    screen.whenTheMatchIsShown();

    // Assert
    screen.thenTheGoalShownIs('2048');
  });

  it('should_show_the_tile_travelling_and_its_cell_empty_when_a_hexa_merge_slide_moved_it', () => {
    // Arrange: the 4 is already on the east edge
    const screen = new MatchViewTestAPI().givenAHexaMergeSlideEastThatMovedTheTile(
      [
        [8, [0, 0]],
        [4, [2, 0]],
      ],
      [0, 0],
      [1, 0],
    );

    // Act
    screen.whenTheMatchIsShown();

    // Assert
    screen
      .thenTheFilmShowsTravelling([{ from: [0, 0], to: [1, 0], reads: '8' }])
      .thenTheFrameShowsOnTheCells(1, [[0, 0], ''], [[2, 0], '4']);
  });

  it('should_show_the_run_travelling_before_the_other_stack_has_it_when_a_hexa_sort_run_was_transferred', () => {
    // Arrange
    const screen = new MatchViewTestAPI()
      .givenAHexaSortMatchWithAStackOn([1, 0], [3, 'color1'])
      .givenAHexaSortMatchOffering([2, 'color1'])
      .givenTheOfferedStackWasPlacedAndItsTopRunTransferred([0, 0], [1, 0], 2);

    // Act
    screen.whenTheMatchIsShown();

    // Assert
    screen
      .thenTheFilmShowsTravelling([{ from: [0, 0], to: [1, 0], reads: '2' }])
      .thenTheFrameShowsOnTheCells(1, [[0, 0], ''], [[1, 0], '3']);
  });

  it('should_show_the_run_leaving_the_board_in_a_second_frame_when_a_hexa_sort_run_was_removed', () => {
    // Arrange
    const screen = new MatchViewTestAPI()
      .givenAHexaSortMatchWithAStackOn([1, 0], [8, 'color1'])
      .givenAHexaSortMatchOffering([2, 'color1'])
      .givenTheOfferedStackWasPlacedTransferredAndTheRunRemoved([0, 0], [1, 0], 2, 10);

    // Act
    screen.whenTheMatchIsShown();

    // Assert
    screen.thenTheFilmShowsTravelling(
      [{ from: [0, 0], to: [1, 0], reads: '2' }],
      [{ from: [1, 0], reads: '10' }],
    );
  });

  it('should_show_the_emptied_cells_leaving_and_the_rest_of_the_piece_in_place_when_a_hexa_lines_line_was_cleared', () => {
    // Arrange: a piece of two cells, one of them on the line that was cleared
    const screen = new MatchViewTestAPI().givenAHexaLinesPieceWasPlacedAndALineEmptied(
      [
        [0, 0],
        [0, 1],
      ],
      [[0, 0]],
    );

    // Act
    screen.whenTheMatchIsShown();

    // Assert
    screen
      .thenTheFilmShowsTravelling([{ from: [0, 0], reads: '' }])
      .thenTheFrameShowsFilled(1, [0, 1]);
  });
});
