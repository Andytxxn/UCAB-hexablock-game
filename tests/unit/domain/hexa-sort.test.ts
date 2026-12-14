import { HexaSortTestAPI } from '@tests/support/api/hexa-sort-test-api';

const CENTRE = [0, 0] as const;
/** The cell east of the centre, and the one east of it. */
const NEIGHBOUR = [1, 0] as const;
const BEYOND = [2, 0] as const;

/*
 * A stack is written as its runs from bottom to top: [2, 'color6'], [8, 'color1'] is 8 color1 tokens on 2 color6.
 * The level is of color1 and color6 stacks, won at 2 goals, unless a test says otherwise.
 */
describe('Hexa Sort (SRT-01 to SRT-06, FUN-06)', () => {
  it('should_start_on_an_empty_board_of_radius_2_offering_a_stack_of_the_level_colours_when_the_level_starts', () => {
    // Arrange
    const game = new HexaSortTestAPI();

    // Act
    game.whenTheMatchStarts();

    // Assert: a hexagon of radius 2 has 19 cells
    game
      .thenTheBoardHasCells(19)
      .thenTheBoardIsEmpty()
      .thenTheOfferedStackOnlyHasTokensOf('color1', 'color6');
  });

  it('should_refuse_to_start_when_no_level_is_given', () => {
    // Arrange
    const game = new HexaSortTestAPI().givenNoLevel();

    // Act
    game.whenTheMatchStarts();

    // Assert
    game.thenTheMatchRefusesToStart();
  });

  it.each([
    { reason: 'the_number_is_below_1' },
    { reason: 'it_has_no_goals' },
    { reason: 'it_has_no_colours' },
    { reason: 'a_colour_repeats' },
  ] as const)('should_reject_the_level_when_$reason', ({ reason }) => {
    // Arrange
    const game = new HexaSortTestAPI();

    // Act
    game.whenALevelIsDefinedWhere(reason);

    // Assert
    game.thenTheLevelIsRejectedFor(reason);
  });

  it('should_put_the_offered_stack_on_the_cell_and_offer_a_new_one_when_the_cell_is_empty', () => {
    // Arrange
    const game = new HexaSortTestAPI().givenTheOfferedStackIs([3, 'color6']);

    // Act
    game.whenThePlayerPlacesTheStackOn(CENTRE);

    // Assert: the new stacks of these tests are two color1 tokens
    game
      .thenTheMoveIsAccepted()
      .thenTheStackOnIs(CENTRE, [3, 'color6'])
      .thenTheOfferedStackIs([2, 'color1']);
  });

  it.each([
    { reason: 'is_taken', cell: NEIGHBOUR },
    { reason: 'is_off_the_board', cell: [3, 0] },
  ] as const)('should_reject_the_move_when_the_cell_$reason', ({ cell }) => {
    // Arrange
    const game = new HexaSortTestAPI()
      .givenAStackOn(NEIGHBOUR, [1, 'color6'])
      .givenTheOfferedStackIs([2, 'color1']);

    // Act
    game.whenThePlayerPlacesTheStackOn(cell);

    // Assert
    game
      .thenTheMoveIsRejected()
      .thenTheStackOnIs(NEIGHBOUR, [1, 'color6'])
      .thenTheOfferedStackIs([2, 'color1']);
  });

  it('should_never_offer_a_stack_that_already_has_ten_tokens_of_one_colour_on_top_when_stacks_are_dealt', () => {
    // Arrange: stacks tall enough to hold ten tokens of one colour
    const game = new HexaSortTestAPI().givenNewStacksHaveBetween(10, 12);

    // Act
    game.whenStacksAreDealtIn(40);

    // Assert
    game.thenEveryStackDealtHasOnTopFewerThan(10);
  });

  it('should_offer_the_same_stacks_when_the_level_starts_from_the_same_seed', () => {
    // Arrange
    const game = new HexaSortTestAPI().givenTheSeed(7);

    // Act
    game.whenTheMatchStarts();

    // Assert
    game.thenTheOfferedStackIsTheOneOfAnotherMatchFromTheSameSeed();
  });

  it('should_move_the_top_tokens_to_the_neighbour_when_the_neighbour_has_more_of_that_colour', () => {
    // Arrange
    const game = new HexaSortTestAPI()
      .givenAStackOn(NEIGHBOUR, [3, 'color1'])
      .givenTheOfferedStackIs([2, 'color1']);

    // Act
    game.whenThePlayerPlacesTheStackOn(CENTRE);

    // Assert
    game.thenTheStackOnIs(NEIGHBOUR, [5, 'color1']).thenTheCellIsEmpty(CENTRE);
  });

  it('should_pull_the_neighbour_tokens_onto_the_placed_stack_when_the_placed_stack_has_more', () => {
    // Arrange
    const game = new HexaSortTestAPI()
      .givenAStackOn(NEIGHBOUR, [2, 'color1'])
      .givenTheOfferedStackIs([3, 'color1']);

    // Act
    game.whenThePlayerPlacesTheStackOn(CENTRE);

    // Assert
    game.thenTheStackOnIs(CENTRE, [5, 'color1']).thenTheCellIsEmpty(NEIGHBOUR);
  });

  it('should_move_the_placed_tokens_to_the_neighbour_when_both_have_as_many', () => {
    // Arrange
    const game = new HexaSortTestAPI()
      .givenAStackOn(NEIGHBOUR, [2, 'color1'])
      .givenTheOfferedStackIs([2, 'color1']);

    // Act
    game.whenThePlayerPlacesTheStackOn(CENTRE);

    // Assert
    game.thenTheStackOnIs(NEIGHBOUR, [4, 'color1']).thenTheCellIsEmpty(CENTRE);
  });

  it('should_move_only_the_top_tokens_of_the_colour_when_other_colours_lie_below', () => {
    // Arrange
    const game = new HexaSortTestAPI()
      .givenAStackOn(NEIGHBOUR, [3, 'color1'])
      .givenTheOfferedStackIs([1, 'color6'], [2, 'color1']);

    // Act
    game.whenThePlayerPlacesTheStackOn(CENTRE);

    // Assert
    game.thenTheStackOnIs(NEIGHBOUR, [5, 'color1']).thenTheStackOnIs(CENTRE, [1, 'color6']);
  });

  it('should_leave_the_cell_empty_when_all_its_tokens_are_transferred', () => {
    // Arrange
    const game = new HexaSortTestAPI()
      .givenAStackOn(NEIGHBOUR, [1, 'color1'])
      .givenTheOfferedStackIs([4, 'color1']);

    // Act
    game.whenThePlayerPlacesTheStackOn(CENTRE);

    // Assert
    game.thenTheCellIsEmpty(NEIGHBOUR);
  });

  it('should_keep_transferring_in_cascade_when_a_transfer_uncovers_another_match', () => {
    // Arrange: color1 goes east, which uncovers the color6 that goes west
    const game = new HexaSortTestAPI()
      .givenAStackOn(NEIGHBOUR, [3, 'color1'])
      .givenAStackOn([-1, 0], [3, 'color6'])
      .givenTheOfferedStackIs([2, 'color6'], [1, 'color1']);

    // Act
    game.whenThePlayerPlacesTheStackOn(CENTRE);

    // Assert
    game
      .thenTheStackOnIs(NEIGHBOUR, [4, 'color1'])
      .thenTheStackOnIs([-1, 0], [5, 'color6'])
      .thenTheCellIsEmpty(CENTRE);
  });

  it('should_announce_each_transfer_in_order_with_its_cells_when_a_cascade_transfers_twice', () => {
    // Arrange: color1 goes east, which uncovers the color6 that goes west
    const game = new HexaSortTestAPI()
      .givenAStackOn(NEIGHBOUR, [3, 'color1'])
      .givenAStackOn([-1, 0], [3, 'color6'])
      .givenTheOfferedStackIs([2, 'color6'], [1, 'color1']);

    // Act
    game.whenThePlayerPlacesTheStackOn(CENTRE);

    // Assert
    game.thenTheTransfersAnnouncedAre([CENTRE, NEIGHBOUR, 1], [CENTRE, [-1, 0], 2]);
  });

  it('should_transfer_nothing_when_no_neighbour_shares_the_top_colour', () => {
    // Arrange
    const game = new HexaSortTestAPI()
      .givenAStackOn(NEIGHBOUR, [3, 'color6'])
      .givenTheOfferedStackIs([2, 'color1']);

    // Act
    game.whenThePlayerPlacesTheStackOn(CENTRE);

    // Assert
    game
      .thenTheStackOnIs(CENTRE, [2, 'color1'])
      .thenTheStackOnIs(NEIGHBOUR, [3, 'color6'])
      .thenTheScoreIs(0);
  });

  it('should_remove_the_tokens_and_meet_a_goal_when_a_stack_reaches_ten_tokens_of_one_colour', () => {
    // Arrange
    const game = new HexaSortTestAPI()
      .givenAStackOn(NEIGHBOUR, [8, 'color1'])
      .givenTheOfferedStackIs([2, 'color1']);

    // Act
    game.whenThePlayerPlacesTheStackOn(CENTRE);

    // Assert
    game.thenTheCellIsEmpty(NEIGHBOUR).thenTheGoalsMetAre(1);
  });

  it('should_announce_the_cell_of_the_stack_when_its_ten_tokens_on_top_are_removed', () => {
    // Arrange
    const game = new HexaSortTestAPI()
      .givenAStackOn(NEIGHBOUR, [8, 'color1'])
      .givenTheOfferedStackIs([2, 'color1']);

    // Act
    game.whenThePlayerPlacesTheStackOn(CENTRE);

    // Assert
    game.thenTheRunsAnnouncedAsRemovedAre([NEIGHBOUR, 10]);
  });

  it('should_keep_the_tokens_below_when_the_ten_tokens_on_top_are_removed', () => {
    // Arrange
    const game = new HexaSortTestAPI()
      .givenAStackOn(NEIGHBOUR, [2, 'color6'], [8, 'color1'])
      .givenTheOfferedStackIs([2, 'color1']);

    // Act
    game.whenThePlayerPlacesTheStackOn(CENTRE);

    // Assert
    game.thenTheStackOnIs(NEIGHBOUR, [2, 'color6']).thenTheGoalsMetAre(1);
  });

  it('should_go_on_in_cascade_when_the_removed_tokens_uncover_a_matching_colour', () => {
    // Arrange: removing the color1 uncovers 2 color6 next to 3 color6
    const game = new HexaSortTestAPI()
      .givenAStackOn(NEIGHBOUR, [2, 'color6'], [8, 'color1'])
      .givenAStackOn(BEYOND, [3, 'color6'])
      .givenTheOfferedStackIs([2, 'color1']);

    // Act
    game.whenThePlayerPlacesTheStackOn(CENTRE);

    // Assert
    game.thenTheStackOnIs(BEYOND, [5, 'color6']).thenTheCellIsEmpty(NEIGHBOUR);
  });

  it('should_win_when_the_goals_of_the_level_are_met', () => {
    // Arrange
    const game = new HexaSortTestAPI()
      .givenTheLevelHasGoals(1)
      .givenAStackOn(NEIGHBOUR, [8, 'color1'])
      .givenTheOfferedStackIs([2, 'color1']);

    // Act
    game.whenThePlayerPlacesTheStackOn(CENTRE);

    // Assert
    game.thenTheMatchIsWon();
  });

  it('should_lose_when_the_placed_stack_fills_the_board', () => {
    // Arrange
    const game = new HexaSortTestAPI()
      .givenEveryCellButTheCentreHoldsAStack()
      .givenTheOfferedStackIs([2, 'color1']);

    // Act
    game.whenThePlayerPlacesTheStackOn(CENTRE);

    // Assert
    game.thenTheMatchIsLost();
  });

  it('should_go_on_when_a_cell_is_free_and_goals_are_missing', () => {
    // Arrange: one goal of the two is met by this move
    const game = new HexaSortTestAPI()
      .givenAStackOn(NEIGHBOUR, [8, 'color1'])
      .givenTheOfferedStackIs([2, 'color1']);

    // Act
    game.whenThePlayerPlacesTheStackOn(CENTRE);

    // Assert
    game.thenTheGoalsMetAre(1).thenTheMatchGoesOn();
  });

  it('should_have_nothing_to_undo_when_a_stack_was_placed', () => {
    // Arrange
    const game = new HexaSortTestAPI().givenTheOfferedStackIs([2, 'color1']);

    // Act
    game.whenThePlayerPlacesTheStackOn(CENTRE);

    // Assert
    game.thenTheMoveIsAccepted().thenThereIsNothingToUndo();
  });

  it('should_score_one_point_per_token_when_tokens_are_transferred', () => {
    // Arrange
    const game = new HexaSortTestAPI()
      .givenAStackOn(NEIGHBOUR, [3, 'color1'])
      .givenTheOfferedStackIs([2, 'color1']);

    // Act
    game.whenThePlayerPlacesTheStackOn(CENTRE);

    // Assert: 2 tokens transferred
    game.thenTheScoreIs(2);
  });

  it('should_score_ten_points_per_token_when_tokens_are_removed', () => {
    // Arrange
    const game = new HexaSortTestAPI()
      .givenAStackOn(NEIGHBOUR, [8, 'color1'])
      .givenTheOfferedStackIs([2, 'color1']);

    // Act
    game.whenThePlayerPlacesTheStackOn(CENTRE);

    // Assert: 2 tokens transferred + 10 tokens removed x 10
    game.thenTheScoreIs(102);
  });

  it('should_complete_the_level_with_its_score_when_the_goals_are_met', () => {
    // Arrange
    const game = new HexaSortTestAPI()
      .givenTheLevelHasGoals(1)
      .givenAStackOn(NEIGHBOUR, [8, 'color1'])
      .givenTheOfferedStackIs([2, 'color1']);

    // Act
    game.whenThePlayerPlacesTheStackOn(CENTRE);

    // Assert: 2 tokens transferred + 10 tokens removed x 10
    game.thenTheLevelIsCompleted().thenTheScoreIs(102);
  });

  it.each([
    {
      name: 'should_be_the_better_result_when_it_is_completed_against_a_higher_score_not_completed',
      result: { completed: true, score: 100 },
      other: { completed: false, score: 300 },
      verdict: 'better',
    },
    {
      name: 'should_be_the_better_result_when_it_has_the_higher_score_and_both_are_completed',
      result: { completed: true, score: 300 },
      other: { completed: true, score: 100 },
      verdict: 'better',
    },
    {
      name: 'should_not_be_the_better_result_when_both_are_tied',
      result: { completed: true, score: 100 },
      other: { completed: true, score: 100 },
      verdict: 'not better',
    },
  ] as const)('$name', ({ result, other, verdict }) => {
    // Arrange
    const game = new HexaSortTestAPI();

    // Act
    game.whenAResultIsComparedWithAnother(result, other);

    // Assert
    game.thenTheResultIs(verdict);
  });
});
