import { HexCoord } from '../../hex/hex-coord';
import { PieceId } from './fit-piece';
import { FitPiecePlaced } from './fit-piece-placed';
import { IFitMove } from './fit-move';
import { FitState } from './fit-state';

/** Put an offered piece with its anchor on a cell of the figure (FIT-02). */
export class PlaceFitPieceMove implements IFitMove {
  constructor(
    readonly pieceId: PieceId,
    readonly origin: HexCoord,
  ) {}

  playOn(state: FitState): FitState | undefined {
    return state.place(this.pieceId, this.origin);
  }

  event(): FitPiecePlaced {
    return new FitPiecePlaced(this.pieceId);
  }
}
