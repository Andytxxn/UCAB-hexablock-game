import { GameEvent } from '../../engine/game-event';
import { PieceId } from './fit-piece';
import { IFitEventVisitor } from './fit-event-visitor';

/** An offered piece went on the figure (FIT-02). */
export class FitPiecePlaced extends GameEvent {
  constructor(readonly pieceId: PieceId) {
    super();
  }

  accept(visitor: IFitEventVisitor): void {
    visitor.fitPiecePlaced?.(this);
  }
}
