import { FitState } from '@/domain/variants/hexa-fit/fit-state';
import { IFitMove } from '@/domain/variants/hexa-fit/fit-move';
import { PlaceFitPieceMove } from '@/domain/variants/hexa-fit/place-fit-piece-move';
import { RemoveFitPieceMove } from '@/domain/variants/hexa-fit/remove-fit-piece-move';
import { RotateFitPieceMove } from '@/domain/variants/hexa-fit/rotate-fit-piece-move';
import { DropPiece, Gesture, TapCell, TapSlot } from '@/presentation/viewmodel/gesture';
import { IGestureMapper } from '@/presentation/viewmodel/gesture-mapper';

/**
 * Reads the gestures of Hexa Fit (§1.2) with the state, since the view carries no piece ids. Slot n is the
 * level's n-th piece (FitPresenter keeps a placed piece's slot empty, so the slots never shift):
 * - a piece dropped from slot n on a cell places it there, its anchor on that cell (FIT-02);
 * - a tap on slot n turns that piece 60° (FIT-03);
 * - a tap on a covered cell takes its piece back to the tray (FIT-05); on an empty cell it is no move.
 * Whether the move is allowed is the rules' call. Any other gesture (a swipe) is no move.
 */
export class FitGestureMapper implements IGestureMapper<IFitMove, FitState> {
  toMove(gesture: Gesture, state: FitState): IFitMove | undefined {
    if (gesture instanceof DropPiece) {
      const piece = state.pieces[gesture.slot];
      return piece && new PlaceFitPieceMove(piece.id, gesture.origin);
    }
    if (gesture instanceof TapSlot) {
      const piece = state.pieces[gesture.slot];
      return piece && new RotateFitPieceMove(piece.id);
    }
    if (gesture instanceof TapCell) {
      const id = state.board.get(gesture.coord);
      return id === undefined ? undefined : new RemoveFitPieceMove(id);
    }
    return undefined;
  }
}
