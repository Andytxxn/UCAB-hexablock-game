import { GameEvent } from '../../engine/game-event';
import { HexCoord } from '../../hex/hex-coord';
import { Color } from './color';
import { ILinesEventVisitor } from './lines-event-visitor';

/** A piece of `color` went on the board, covering `cells` (LIN-08 scores one point for each). */
export class PiecePlaced extends GameEvent {
  constructor(
    readonly cells: readonly HexCoord[],
    readonly color: Color,
  ) {
    super();
  }

  accept(visitor: ILinesEventVisitor): void {
    visitor.piecePlaced?.(this);
  }
}
