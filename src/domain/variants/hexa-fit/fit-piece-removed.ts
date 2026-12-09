import { GameEvent } from '../../engine/game-event';
import { PieceId } from './fit-piece';

/** A placed piece came off the figure, back on offer (FIT-05). */
export class FitPieceRemoved extends GameEvent {
  constructor(readonly pieceId: PieceId) {
    super();
  }
}
