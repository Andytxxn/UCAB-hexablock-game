import { HexCoord } from './hex-coord';
import { Piece } from './piece';

const bar = (): Piece => Piece.of([HexCoord.of(0, 0), HexCoord.of(1, 0)]);
const triangle = (): Piece => Piece.of([HexCoord.of(0, 0), HexCoord.of(1, 0), HexCoord.of(0, 1)]);

describe('Piece', () => {
  it('should_equal_a_shifted_copy_when_only_the_position_differs', () => {
    // Arrange
    const shifted = Piece.of([HexCoord.of(3, 2), HexCoord.of(4, 2)]);

    // Act
    const same = bar().equals(shifted);

    // Assert
    expect(same).toBe(true);
  });

  it('should_turn_60_degrees_counterclockwise_when_rotated_once', () => {
    // Arrange: one step maps (1, 0) to (1, -1)
    const expected = Piece.of([HexCoord.of(0, 0), HexCoord.of(1, -1)]);

    // Act
    const rotated = bar().rotate60();

    // Assert
    expect(rotated.equals(expected)).toBe(true);
  });

  it('should_be_the_same_piece_when_rotated_six_times', () => {
    // Arrange
    const piece = triangle();

    // Act
    const rotated = piece.rotate60(6);

    // Assert
    expect(rotated.equals(piece)).toBe(true);
  });

  it('should_differ_when_rotated_into_another_orientation', () => {
    // Arrange
    const piece = triangle();

    // Act
    const rotated = piece.rotate60(1);

    // Assert
    expect(rotated.equals(piece)).toBe(false);
  });

  it('should_cover_the_cells_next_to_the_origin_when_placed', () => {
    // Arrange
    const origin = HexCoord.of(2, -1);

    // Act
    const cells = bar().placedAt(origin);

    // Assert
    expect(cells.map((c) => c.key)).toEqual(['2,-1', '3,-1']);
  });

  it.each([
    { name: 'single', piece: Piece.of([HexCoord.of(0, 0)]), count: 1 },
    { name: 'bar', piece: bar(), count: 3 },
    { name: 'triangle', piece: triangle(), count: 2 },
  ])('should_list_$count_distinct_orientations_when_the_piece_is_a_$name', ({ piece, count }) => {
    // Act
    const orientations = piece.orientations();

    // Assert
    expect(orientations).toHaveLength(count);
    expect(orientations[0].equals(piece)).toBe(true);
  });

  it.each([
    { name: 'empty', cells: [] },
    { name: 'repeated', cells: [HexCoord.of(0, 0), HexCoord.of(0, 0)] },
  ])('should_reject_the_cells_when_they_are_$name', ({ cells }) => {
    // Arrange
    const build = () => Piece.of(cells);

    // Act / Assert
    expect(build).toThrow(RangeError);
  });
});
