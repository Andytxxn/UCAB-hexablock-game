import { IBoardShape } from './board-shape';
import { CoordOutsideBoardError, HexBoard } from './hex-board';
import { HexCoord } from './hex-coord';
import { FigureShape } from './figure-shape';
import { HexDirection } from './hex-direction';
import { HexagonShape } from './hexagon-shape';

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

  it.each([
    { cell: east, expected: true },
    { cell: outside, expected: false },
  ])('should_tell_whether_$cell.key_is_on_the_board_when_asked', ({ cell, expected }) => {
    // Arrange
    const board = HexBoard.empty<string>(twoCells);

    // Act
    const contains = board.contains(cell);

    // Assert
    expect(contains).toBe(expected);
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

describe('HexBoard traversals', () => {
  it.each([
    { cell: HexCoord.of(0, 0), count: 6 },
    { cell: HexCoord.of(1, -1), count: 3 },
  ])(
    'should_list_only_the_neighbors_on_the_board_when_asked ($cell.q,$cell.r)',
    ({ cell, count }) => {
      // Arrange
      const board = HexBoard.empty<string>(new HexagonShape(1));

      // Act
      const neighbors = board.neighbors(cell);

      // Assert
      expect(neighbors).toHaveLength(count);
      expect(neighbors.every((n) => n.distanceTo(cell) === 1)).toBe(true);
    },
  );

  it('should_split_a_radius_4_board_into_lines_of_5_to_9_cells_when_walking_an_axis', () => {
    // Arrange
    const board = HexBoard.empty<string>(new HexagonShape(4));

    // Act
    const lines = board.linesAlong(HexDirection.East);

    // Assert
    expect(lines.map((l) => l.length).sort()).toEqual([5, 5, 6, 6, 7, 7, 8, 8, 9]);
  });

  it('should_cover_every_cell_once_when_walking_each_axis', () => {
    // Arrange
    const board = HexBoard.empty<string>(new HexagonShape(4));

    // Act
    const perAxis = HexDirection.AXES.map((d) =>
      board
        .linesAlong(d)
        .flat()
        .map((c) => c.key),
    );

    // Assert
    perAxis.forEach((keys) => expect(new Set(keys).size).toBe(61));
    perAxis.forEach((keys) => expect(keys).toHaveLength(61));
  });

  it.each(HexDirection.ALL.map((d) => [d]))(
    'should_order_each_line_in_the_walking_direction_when_walking_any_direction (%#)',
    (direction) => {
      // Arrange
      const board = HexBoard.empty<string>(new HexagonShape(2));

      // Act
      const lines = board.linesAlong(direction);

      // Assert
      const steps = lines.flatMap((l) =>
        l.slice(1).map((c, i) => c.equals(l[i].neighbor(direction))),
      );
      expect(steps.every(Boolean)).toBe(true);
    },
  );

  it('should_break_a_line_at_a_gap_when_the_shape_has_holes', () => {
    // Arrange
    const [a, b, c] = [HexCoord.of(0, 0), HexCoord.of(1, 0), HexCoord.of(3, 0)];
    const board = HexBoard.empty<string>(new FigureShape([c, a, b]));

    // Act
    const lines = board.linesAlong(HexDirection.East);

    // Assert
    expect(lines).toEqual([[a, b], [c]]);
  });
});
