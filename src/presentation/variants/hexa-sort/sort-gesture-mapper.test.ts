import { HexCoord } from '@/domain/hex/hex-coord';
import { DropPiece, Swipe } from '@/presentation/viewmodel/gesture';

import { SortGestureMapper } from './sort-gesture-mapper';

describe('SortGestureMapper', () => {
  it('should_place_offered_stack_on_drop_cell_when_piece_is_dropped', () => {
    // Arrange
    const mapper = new SortGestureMapper();

    // Act
    const move = mapper.toMove(new DropPiece(0, HexCoord.of(1, -1)));

    // Assert
    expect(move?.cell).toEqual(HexCoord.of(1, -1));
  });

  it('should_return_no_move_when_gesture_is_a_swipe', () => {
    // Arrange
    const mapper = new SortGestureMapper();

    // Act
    const move = mapper.toMove(new Swipe(0, 100));

    // Assert
    expect(move).toBeUndefined();
  });
});
