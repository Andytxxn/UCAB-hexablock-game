import { GameEvent } from '../../engine/game-event';
import { PieceId } from './fit-piece';

/** An offered piece went on the figure (FIT-02). */
export class FitPiecePlaced extends GameEvent {
  constructor(readonly pieceId: PieceId) {
    super();
  }
}
