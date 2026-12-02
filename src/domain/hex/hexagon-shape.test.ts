import { HexCoord } from './hex-coord';
import { HexagonShape } from './hexagon-shape';

describe('HexagonShape', () => {
  it.each([
    { radius: 0, cells: 1 },
    { radius: 2, cells: 19 },
    { radius: 4, cells: 61 },
  ])('should_have_$cells_cells_when_the_radius_is_$radius', ({ radius, cells }) => {
    // Arrange
    const shape = new HexagonShape(radius);

    // Act
    const coords = shape.allCoords();

    // Assert
    expect(new Set(coords.map((c) => c.key)).size).toBe(cells);
  });

  it('should_contain_only_cells_within_the_radius_when_asked', () => {
    // Arrange
    const shape = new HexagonShape(2);

    // Act
    const edge = shape.contains(HexCoord.of(2, -2));
    const beyond = shape.contains(HexCoord.of(2, 1));

    // Assert
    expect(edge).toBe(true);
    expect(beyond).toBe(false);
  });
});
