import { GesturesTestAPI } from '@tests/support/api/gestures-test-api';

const CENTRE = [0, 0] as const;

/*
 * The Hexa Fit match of these tests has piece a in slot 0 and piece b in slot 1.
 * A swipe is given by its angle in degrees, counterclockwise from east.
 */
describe('Gestures of each game (LIN-03, FIT-02, FIT-03, FIT-05, SRT-02, MRG-02)', () => {
  it('should_place_the_piece_of_the_slot_on_the_cell_when_a_hexa_lines_piece_is_dropped', () => {
    // Arrange
    const board = new GesturesTestAPI();

    // Act
    board.whenAHexaLinesPieceIsDropped(2, [1, -1]);

    // Assert
    board.thenTheMoveIsToPlaceTheHexaLinesPieceOfSlotOn(2, [1, -1]);
  });

  it('should_place_the_piece_on_the_cell_when_a_hexa_fit_piece_is_dropped', () => {
    // Arrange
    const board = new GesturesTestAPI();

    // Act
    board.whenAHexaFitPieceIsDropped(1, [0, 1]);

    // Assert
    board.thenTheMoveIsToPlaceTheHexaFitPieceOn('b', [0, 1]);
  });

  it('should_rotate_the_piece_when_an_offered_hexa_fit_piece_is_tapped', () => {
    // Arrange
    const board = new GesturesTestAPI();

    // Act
    board.whenAHexaFitSlotIsTapped(1);

    // Assert
    board.thenTheMoveIsToRotateTheHexaFitPiece('b');
  });

  it('should_remove_the_piece_when_a_placed_hexa_fit_piece_is_tapped', () => {
    // Arrange: piece a covers [0, 0] and [1, 0]
    const board = new GesturesTestAPI().givenTheFirstHexaFitPieceIsOnTheBoard();

    // Act
    board.whenAHexaFitCellIsTapped([1, 0]);

    // Assert
    board.thenTheMoveIsToRemoveTheHexaFitPiece('a');
  });

  it('should_place_the_offered_stack_on_the_cell_when_a_hexa_sort_stack_is_dropped', () => {
    // Arrange
    const board = new GesturesTestAPI();

    // Act
    board.whenTheHexaSortStackIsDropped([1, -1]);

    // Assert
    board.thenTheMoveIsToPlaceTheStackOn([1, -1]);
  });

  // prettier-ignore
  it.each([
    { name: 'should_slide_east_when_the_hexa_merge_swipe_points_near_0_degrees', direction: 'east', degrees: 20 },
    { name: 'should_slide_north-east_when_the_hexa_merge_swipe_points_near_60_degrees', direction: 'north-east', degrees: 45 },
    { name: 'should_slide_north-west_when_the_hexa_merge_swipe_points_near_120_degrees', direction: 'north-west', degrees: 135 },
    { name: 'should_slide_west_when_the_hexa_merge_swipe_points_near_180_degrees', direction: 'west', degrees: 190 },
    { name: 'should_slide_south-west_when_the_hexa_merge_swipe_points_near_240_degrees', direction: 'south-west', degrees: 225 },
    { name: 'should_slide_south-east_when_the_hexa_merge_swipe_points_near_300_degrees', direction: 'south-east', degrees: -45 },
  ] as const)('$name', ({ direction, degrees }) => {
    // Arrange
    const board = new GesturesTestAPI();

    // Act
    board.whenAHexaMergeSwipePoints(degrees);

    // Assert
    board.thenTheMoveIsToSlide(direction);
  });

  it('should_make_no_move_when_the_hexa_merge_swipe_is_too_short', () => {
    // Arrange
    const board = new GesturesTestAPI();

    // Act: 10 pixels long
    board.whenAHexaMergeSwipePoints(0, 10);

    // Assert
    board.thenItIsNoMove();
  });

  // prettier-ignore
  it.each([
    { name: 'should_make_no_move_when_hexa_lines_receives_a_swipe', game: 'hexa-lines', gesture: 'a swipe' },
    { name: 'should_make_no_move_when_hexa_sort_receives_a_swipe', game: 'hexa-sort', gesture: 'a swipe' },
    { name: 'should_make_no_move_when_hexa_fit_receives_a_tap_on_an_empty_cell', game: 'hexa-fit', gesture: 'a tap on an empty cell' },
  ] as const)('$name', ({ game, gesture }) => {
    // Arrange
    const board = new GesturesTestAPI();

    // Act
    board.whenTheGameReceives(game, gesture);

    // Assert
    board.thenItIsNoMove();
  });
});
