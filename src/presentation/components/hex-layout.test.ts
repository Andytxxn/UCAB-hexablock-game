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

describe('HexLayout.stack', () => {
  it('should_raise_top_token_by_count_minus_one_thicknesses_capped_at_max_lift_when_stack_has_n_tokens', () => {
    // Arrange
    // Size 10: a token is 1.2 px thick (0.12 · size) and no stack rises more than 10 px (1 · size).
    const layout = new HexLayout(10);
    const center = { x: 5, y: 50 };

    // Act
    const short = layout.stack(center, 4);
    const tall = layout.stack(center, 20);

    // Assert
    expect(short).toHaveLength(4);
    expect(short[0]).toEqual(center);
    expect(short[3].x).toBe(center.x);
    expect(short[3].y).toBeCloseTo(center.y - 3 * 1.2);
    expect(tall[0]).toEqual(center);
    expect(center.y - tall[19].y).toBeLessThanOrEqual(10 + 1e-9);
    expect(center.y - tall[19].y).toBeGreaterThan(3 * 1.2);
  });
});
