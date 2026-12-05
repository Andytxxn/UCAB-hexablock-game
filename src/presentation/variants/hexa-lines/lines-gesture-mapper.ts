import { PlacePieceMove } from '@/domain/variants/hexa-lines/place-piece-move';
import { DropPiece, Gesture } from '@/presentation/viewmodel/gesture';
import { IGestureMapper } from '@/presentation/viewmodel/gesture-mapper';

/**
 * Reads a dropped piece as a Hexa Lines placement (LIN-03): the same slot, with its anchor on the cell it was
 * dropped on. Whether it fits is the rules' call. Any other gesture, a swipe on the board included, is no move.
 */
export class LinesGestureMapper implements IGestureMapper<PlacePieceMove> {
  toMove(gesture: Gesture): PlacePieceMove | undefined {
    if (!(gesture instanceof DropPiece)) return undefined;
    return new PlacePieceMove(gesture.slot, gesture.origin);
  }
}
