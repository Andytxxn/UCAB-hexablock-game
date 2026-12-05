import { HexCoord } from '@/domain/hex/hex-coord';

import { HexLayout } from './hex-layout';
import { PieceDrag } from './piece-drag';

describe('PieceDrag', () => {
  it('should_land_on_expected_cell_when_finger_holds_piece_at_known_point', () => {
    // Arrange
    // A straight 3: its centroid is a whole cell right of its anchor, and the lift is a whole row,
    // so forgetting either one lands on another cell.
    const layout = new HexLayout(10);
    const drag = new PieceDrag(layout, 15);
    const bar = [HexCoord.of(0, 0), HexCoord.of(1, 0), HexCoord.of(2, 0)];
    const centroid = layout.toPixel(HexCoord.of(1, 0));
    const boardOrigin = { x: 100, y: 200 };
    const target = layout.toPixel(HexCoord.of(1, 2));
    const finger = {
      x: boardOrigin.x + target.x + centroid.x,
      y: boardOrigin.y + target.y + centroid.y + 15,
    };

    // Act
    const cell = drag.cellAt(finger, bar, boardOrigin);

    // Assert
    expect(cell).toEqual(HexCoord.of(1, 2));
  });
});
