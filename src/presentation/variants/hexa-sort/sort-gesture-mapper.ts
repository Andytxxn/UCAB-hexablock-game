import { PlaceStackMove } from '@/domain/variants/hexa-sort/place-stack-move';
import { DropPiece, Gesture } from '@/presentation/viewmodel/gesture';
import { IGestureMapper } from '@/presentation/viewmodel/gesture-mapper';

/**
 * Reads the offered stack dropped on a cell as a Hexa Sort placement (SRT-02). There is one stack on offer, so
 * the slot does not matter; whether the cell is empty is the rules' call. Any other gesture is no move.
 */
export class SortGestureMapper implements IGestureMapper<PlaceStackMove> {
  toMove(gesture: Gesture): PlaceStackMove | undefined {
    if (!(gesture instanceof DropPiece)) return undefined;
    return new PlaceStackMove(gesture.origin);
  }
}
