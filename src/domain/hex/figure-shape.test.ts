import { FigureShape } from './figure-shape';
import { HexCoord } from './hex-coord';

const cells = [HexCoord.of(0, 0), HexCoord.of(1, 0), HexCoord.of(3, -2)];

describe('FigureShape', () => {
  it('should_contain_exactly_the_given_cells_when_built_from_a_figure', () => {
    // Arrange
    const shape = new FigureShape(cells);

    // Act
    const inside = cells.every((c) => shape.contains(c));
    const outside = shape.contains(HexCoord.of(2, -1));

    // Assert
    expect(inside).toBe(true);
    expect(outside).toBe(false);
  });

  it('should_list_each_cell_once_when_the_figure_repeats_a_cell', () => {
    // Arrange
    const shape = new FigureShape([...cells, HexCoord.of(1, 0)]);

    // Act
    const coords = shape.allCoords();

    // Assert
    expect(coords).toEqual(cells);
  });
});
