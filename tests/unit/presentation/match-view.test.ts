import { MatchViewTestAPI } from '@tests/support/api/match-view-test-api';

/*
 * The Hexa Fit match of these tests has piece a in slot 0 and piece b in slot 1.
 * A stack is written as its runs from bottom to top: [1, 'blue'], [2, 'red'] is 2 red tokens on 1 blue.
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

  it('should_show_an_empty_slot_when_a_hexa_fit_piece_is_on_the_board', () => {
    // Arrange
    const screen = new MatchViewTestAPI().givenAHexaFitMatchWhereTheFirstPieceIsOnTheBoard();

    // Act
    screen.whenTheMatchIsShown();

    // Assert
    screen.thenTheTrayShows('empty', 'a piece');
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
      [1, 'blue'],
      [2, 'red'],
    );

    // Act
    screen.whenTheMatchIsShown();

    // Assert
    screen.thenTheCellShowsTheTokens([1, 0], 'blue', 'red', 'red');
  });

  it('should_show_the_offered_stack_in_the_tray_when_a_hexa_sort_match_is_shown', () => {
    // Arrange
    const screen = new MatchViewTestAPI().givenAHexaSortMatchOffering([1, 'blue'], [1, 'red']);

    // Act
    screen.whenTheMatchIsShown();

    // Assert
    screen.thenTheTrayShowsOneStackOf('blue', 'red');
  });

  it('should_show_the_size_of_its_top_run_on_the_offered_stack_when_a_hexa_sort_match_is_shown', () => {
    // Arrange
    const screen = new MatchViewTestAPI().givenAHexaSortMatchOffering([1, 'blue'], [2, 'red']);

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
});
