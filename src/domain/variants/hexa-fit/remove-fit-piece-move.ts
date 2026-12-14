import { PieceId } from './fit-piece';
import { FitPieceRemoved } from './fit-piece-removed';
import { IFitMove } from './fit-move';
import { FitState } from './fit-state';

/** Take a placed piece off the board, back on offer (FIT-05). */
export class RemoveFitPieceMove implements IFitMove {
  constructor(readonly pieceId: PieceId) {}

  playOn(state: FitState): FitState | undefined {
    return state.remove(this.pieceId);
  }

  event(): FitPieceRemoved {
    return new FitPieceRemoved(this.pieceId);
  }
}
