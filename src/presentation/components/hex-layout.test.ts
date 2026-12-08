import { HexCoord } from '@/domain/hex/hex-coord';

import { HexLayout } from './hex-layout';

describe('HexLayout', () => {
  it('should_place_cell_at_expected_pixel_when_coord_has_both_axes', () => {
    // Arrange
    const layout = new HexLayout(10);

    // Act
    const point = layout.toPixel(HexCoord.of(1, 1));

    // Assert
    expect(point.x).toBeCloseTo(15 * Math.sqrt(3));
    expect(point.y).toBeCloseTo(15);
  });
});

describe('HexLayout.fromPixel', () => {
  it('should_return_same_coord_when_pixel_of_cell_is_converted_back', () => {
    // Arrange
    const layout = new HexLayout(10);
    const pixel = layout.toPixel(HexCoord.of(2, -3));

    // Act
    const coord = layout.fromPixel(pixel);

    // Assert
    expect(coord).toEqual(HexCoord.of(2, -3));
  });

  it('should_pick_nearest_cell_when_point_is_just_past_edge_between_two_cells', () => {
    // Arrange
    // Just past the edge shared by (0, 0) and (1, 0), near its upper end: rounding q and r on their own
    // would answer (0, 0).
    const layout = new HexLayout(10);
    const point = { x: 10 * (Math.sqrt(3) / 2 + 0.02), y: 10 * 0.4 };

    // Act
    const coord = layout.fromPixel(point);

    // Assert
    expect(coord).toEqual(HexCoord.of(1, 0));
  });
});

describe('HexLayout.bands', () => {
  it('should_split_hexagon_into_bands_stacked_bottom_to_top', () => {
    // Arrange
    // Size 10: the hexagon spans y from -10 (top vertex) to 10 (bottom vertex), so each of 4 bands is 5 px tall.
    const layout = new HexLayout(10);

    // Act
    const bands = layout.bands({ x: 0, y: 0 }, 4);

    // Assert
    const ranges = bands.map((band) => {
      const ys = band.map((p) => p.y);
      return [Math.min(...ys), Math.max(...ys)];
    });
    expect(ranges).toHaveLength(4);
    [
      [5, 10],
      [0, 5],
      [-5, 0],
      [-10, -5],
    ].forEach(([min, max], i) => {
      expect(ranges[i][0]).toBeCloseTo(min);
      expect(ranges[i][1]).toBeCloseTo(max);
    });
  });
});
