import { HexBoard } from '../../hex/hex-board';
import { HexCoord } from '../../hex/hex-coord';
import { HexagonShape } from '../../hex/hexagon-shape';
import { ColorStack } from './color-stack';
import { TransferCascade } from './transfer-cascade';

const centre = HexCoord.of(0, 0);
const east = HexCoord.of(1, 0);
const west = HexCoord.of(-1, 0);

/** A radius-2 board with the given stacks, bottom to top. */
function boardWith(stacks: [HexCoord, string[]][]): HexBoard<ColorStack> {
  const board = HexBoard.empty<ColorStack>(new HexagonShape(2));
  for (const [c, tokens] of stacks) board.set(c, ColorStack.of(tokens));
  return board;
}

const tokensAt = (board: HexBoard<ColorStack>, c: HexCoord) => board.get(c)?.tokens;
const cascade = () => new TransferCascade(10);

describe('TransferCascade', () => {
  it('should_move_the_placed_run_to_the_neighbour_when_the_neighbour_has_more_of_that_colour', () => {
    // Arrange
    const board = boardWith([
      [centre, ['red', 'red']],
      [east, ['red', 'red', 'red']],
    ]);

    // Act
    const result = cascade().resolve(board, centre);

    // Assert
    expect(tokensAt(board, east)).toEqual(['red', 'red', 'red', 'red', 'red']);
    expect(board.isEmpty(centre)).toBe(true);
    expect(result.transferred).toBe(2);
  });

  it('should_pull_the_neighbour_run_onto_the_placed_stack_when_the_placed_one_has_more', () => {
    // Arrange
    const board = boardWith([
      [centre, ['red', 'red', 'red']],
      [east, ['blue', 'red']],
    ]);

    // Act
    cascade().resolve(board, centre);

    // Assert
    expect(tokensAt(board, centre)).toEqual(['red', 'red', 'red', 'red']);
    expect(tokensAt(board, east)).toEqual(['blue']);
  });

  it('should_move_the_placed_run_to_the_neighbour_when_both_have_as_many', () => {
    // Arrange
    const board = boardWith([
      [centre, ['blue', 'red', 'red']],
      [east, ['red', 'red']],
    ]);

    // Act
    cascade().resolve(board, centre);

    // Assert
    expect(tokensAt(board, east)).toEqual(['red', 'red', 'red', 'red']);
    expect(tokensAt(board, centre)).toEqual(['blue']);
  });

  it('should_keep_transferring_in_cascade_when_a_transfer_uncovers_another_match', () => {
    // Arrange: once the red leaves the centre, its blue meets the blue to the west
    const board = boardWith([
      [centre, ['blue', 'red']],
      [east, ['red', 'red', 'red']],
      [west, ['blue', 'blue', 'blue']],
    ]);

    // Act
    const result = cascade().resolve(board, centre);

    // Assert
    expect(tokensAt(board, east)).toHaveLength(4);
    expect(tokensAt(board, west)).toHaveLength(4);
    expect(board.isEmpty(centre)).toBe(true);
    expect(result.transferred).toBe(2);
  });

  it('should_remove_only_the_top_run_when_it_reaches_ten_tokens_of_one_colour', () => {
    // Arrange
    const board = boardWith([
      [centre, ['red', 'red']],
      [east, ['green', 'blue', ...Array<string>(8).fill('red')]],
    ]);

    // Act
    const result = cascade().resolve(board, centre);

    // Assert
    expect(tokensAt(board, east)).toEqual(['green', 'blue']);
    expect(result.cleared).toEqual([10]);
  });

  it('should_go_on_in_cascade_when_a_cleared_run_uncovers_a_matching_colour', () => {
    // Arrange: under the reds of the east stack lies a blue, next to two blues further east
    const farEast = HexCoord.of(2, 0);
    const board = boardWith([
      [centre, ['red', 'red']],
      [east, ['blue', ...Array<string>(8).fill('red')]],
      [farEast, ['blue', 'blue']],
    ]);

    // Act
    const result = cascade().resolve(board, centre);

    // Assert
    expect(board.isEmpty(east)).toBe(true);
    expect(tokensAt(board, farEast)).toEqual(['blue', 'blue', 'blue']);
    expect(result).toEqual({ transferred: 3, cleared: [10] });
  });

  it('should_change_nothing_when_no_neighbour_shares_the_top_colour', () => {
    // Arrange
    const board = boardWith([
      [centre, ['red']],
      [east, ['red', 'blue']],
    ]);

    // Act
    const result = cascade().resolve(board, centre);

    // Assert
    expect(tokensAt(board, centre)).toEqual(['red']);
    expect(result).toEqual({ transferred: 0, cleared: [] });
  });
});
