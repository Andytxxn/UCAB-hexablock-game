import { GameEvent } from '../../engine/game-event';
import { PieceId } from './fit-piece';
import { IFitEventVisitor } from './fit-event-visitor';

/** A placed piece came off the figure, back on offer (FIT-05). */
export class FitPieceRemoved extends GameEvent {
  constructor(readonly pieceId: PieceId) {
    super();
  }

  accept(visitor: IFitEventVisitor): void {
    visitor.fitPieceRemoved?.(this);
  }
}
