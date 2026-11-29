import { IBoardShape } from './board-shape';
import { CoordOutsideBoardError, HexBoard } from './hex-board';
import { HexCoord } from './hex-coord';

const origin = HexCoord.of(0, 0);
const east = HexCoord.of(1, 0);
const outside = HexCoord.of(5, 5);

/** Two-cell shape, enough to tell inside from outside. */
const twoCells: IBoardShape = {
  contains: (c) => c.equals(origin) || c.equals(east),
  allCoords: () => [origin, east],
};

describe('HexBoard', () => {
  it('should_be_empty_everywhere_when_created', () => {
    // Arrange
    const board = HexBoard.empty<string>(twoCells);

    // Act
    const empty = board.isEmpty(origin) && board.isEmpty(east);

    // Assert
    expect(empty).toBe(true);
  });

  it('should_return_the_content_when_a_cell_is_set', () => {
    // Arrange
    const board = HexBoard.empty<string>(twoCells);

    // Act
    board.set(HexCoord.of(1, 0), 'red');

    // Assert
    expect(board.get(east)).toBe('red');
  });

  it('should_empty_the_cell_when_set_to_undefined', () => {
    // Arrange
    const board = HexBoard.empty<string>(twoCells);
    board.set(origin, 'red');

    // Act
    board.set(origin, undefined);

    // Assert
    expect(board.isEmpty(origin)).toBe(true);
  });

  it('should_throw_when_setting_a_cell_outside_the_shape', () => {
    // Arrange
    const board = HexBoard.empty<string>(twoCells);

    // Act
    const set = () => board.set(outside, 'red');

    // Assert
    expect(set).toThrow(CoordOutsideBoardError);
  });

  it('should_list_the_coords_of_its_shape', () => {
    // Arrange
    const board = HexBoard.empty<string>(twoCells);

    // Act
    const coords = [...board.coords()];

    // Assert
    expect(coords).toEqual([origin, east]);
  });

  it('should_leave_the_original_untouched_when_the_copy_changes', () => {
    // Arrange
    const board = HexBoard.empty<string>(twoCells);
    board.set(origin, 'red');
    const copy = board.copy();

    // Act
    copy.set(origin, 'blue');

    // Assert
    expect(board.get(origin)).toBe('red');
    expect(copy.get(origin)).toBe('blue');
  });
});
