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
