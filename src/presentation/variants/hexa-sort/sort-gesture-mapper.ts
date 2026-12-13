import { PlaceStackMove } from '@/domain/variants/hexa-sort/place-stack-move';
import { SortState } from '@/domain/variants/hexa-sort/sort-state';
import { Gesture } from '@/presentation/viewmodel/gesture';
import { IGestureMapper } from '@/presentation/viewmodel/gesture-mapper';

/**
 * Reads the offered stack dropped on a cell as a Hexa Sort placement (SRT-02). There is one stack on offer, so
 * the slot and the state do not matter; whether the cell is empty is the rules' call. Any other gesture is no move.
 */
export class SortGestureMapper implements IGestureMapper<PlaceStackMove, SortState> {
  toMove(gesture: Gesture): PlaceStackMove | undefined {
    return gesture.accept({ dropPiece: ({ origin }) => new PlaceStackMove(origin) });
  }
}
