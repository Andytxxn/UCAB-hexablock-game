import { HexDirection } from '@/domain/hex/hex-direction';
import { Swipe } from '@/presentation/viewmodel/gesture';

import { MergeGestureMapper } from './merge-gesture-mapper';

const degrees = (d: number) => (d * Math.PI) / 180;

describe('MergeGestureMapper', () => {
  it('should_slide_north_west_when_swipe_angle_is_near_120_degrees', () => {
    // Arrange
    const mapper = new MergeGestureMapper();

    // Act
    const move = mapper.toMove(new Swipe(degrees(110), 100));

    // Assert
    expect(move?.direction).toBe(HexDirection.NorthWest);
  });

  it('should_return_no_move_when_swipe_is_shorter_than_threshold', () => {
    // Arrange
    const mapper = new MergeGestureMapper();

    // Act
    const move = mapper.toMove(new Swipe(degrees(110), 10));

    // Assert
    expect(move).toBeUndefined();
  });
});
