import { GameEvent } from '../../engine/game-event';

/** A piece went on the board, covering `cells` cells (LIN-08 scores one point each). */
export class PiecePlaced extends GameEvent {
  constructor(readonly cells: number) {
    super();
  }
}
