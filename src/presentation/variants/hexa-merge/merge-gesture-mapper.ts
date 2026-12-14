import { HexDirection } from '@/domain/hex/hex-direction';
import { MergeState } from '@/domain/variants/hexa-merge/merge-state';
import { SlideMove } from '@/domain/variants/hexa-merge/slide-move';
import { Gesture } from '@/presentation/viewmodel/gesture';
import { IGestureMapper } from '@/presentation/viewmodel/gesture-mapper';

const SIXTY_DEGREES = Math.PI / 3;

/**
 * Reads a swipe as a Hexa Merge slide (MRG-02): the nearest of the 6 directions to its angle. With pointy-top
 * cells and y up, the neighbours lie at 0°, 60°, … 300°, in the order of HexDirection.ALL (East, NorthEast,
 * NorthWest, West, SouthWest, SouthEast), so rounding the angle to a multiple of 60° picks the direction.
 * A swipe shorter than `minDistance` pixels, or any other gesture, is no move. The state is not read.
 */
export class MergeGestureMapper implements IGestureMapper<SlideMove, MergeState> {
  constructor(private readonly minDistance = 30) {}

  toMove(gesture: Gesture): SlideMove | undefined {
    return gesture.accept<SlideMove | undefined>({
      swipe: ({ angle, distance }) => {
        if (distance < this.minDistance) return undefined;
        const steps = Math.round(angle / SIXTY_DEGREES);
        // Wraps negative angles and angles near 360° back into 0…5.
        const index = ((steps % 6) + 6) % 6;
        return new SlideMove(HexDirection.ALL[index]);
      },
    });
  }
}
