import { GameEvent } from '../../engine/game-event';
import { PieceId } from './fit-piece';

/** An offered piece turned 60° counterclockwise (FIT-03). */
export class FitPieceRotated extends GameEvent {
  constructor(readonly pieceId: PieceId) {
    super();
  }
}
