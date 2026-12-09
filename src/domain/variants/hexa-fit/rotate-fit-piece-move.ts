import { PieceId } from './fit-piece';
import { FitPieceRotated } from './fit-piece-rotated';
import { IFitMove } from './fit-move';
import { FitState } from './fit-state';

/** Turn an offered piece 60° counterclockwise (FIT-03, team decision 2026-12-05: only pieces on offer turn). */
export class RotateFitPieceMove implements IFitMove {
  constructor(readonly pieceId: PieceId) {}

  playOn(state: FitState): FitState | undefined {
    return state.rotate(this.pieceId);
  }

  event(): FitPieceRotated {
    return new FitPieceRotated(this.pieceId);
  }
}
