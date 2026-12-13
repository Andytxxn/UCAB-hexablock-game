import { GameEvent } from '../../engine/game-event';
import { PieceId } from './fit-piece';
import { IFitEventVisitor } from './fit-event-visitor';

/** An offered piece turned 60° counterclockwise (FIT-03). */
export class FitPieceRotated extends GameEvent {
  constructor(readonly pieceId: PieceId) {
    super();
  }

  accept(visitor: IFitEventVisitor): void {
    visitor.fitPieceRotated?.(this);
  }
}
