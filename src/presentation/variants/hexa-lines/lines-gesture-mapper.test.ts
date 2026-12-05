import { HexCoord } from '@/domain/hex/hex-coord';
import { DropPiece, Swipe } from '@/presentation/viewmodel/gesture';

import { LinesGestureMapper } from './lines-gesture-mapper';

describe('LinesGestureMapper', () => {
  it('should_place_slot_piece_at_drop_cell_when_piece_is_dropped', () => {
    // Arrange
    const mapper = new LinesGestureMapper();

    // Act
    const move = mapper.toMove(new DropPiece(2, HexCoord.of(1, -1)));

    // Assert
    expect(move?.slot).toBe(2);
    expect(move?.origin).toEqual(HexCoord.of(1, -1));
  });

  it('should_return_no_move_when_gesture_is_a_swipe', () => {
    // Arrange
    const mapper = new LinesGestureMapper();

    // Act
    const move = mapper.toMove(new Swipe(0, 100));

    // Assert
    expect(move).toBeUndefined();
  });
});
