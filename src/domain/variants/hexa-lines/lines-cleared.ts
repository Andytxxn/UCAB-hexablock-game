import { GameEvent } from '../../engine/game-event';
import { HexCoord } from '../../hex/hex-coord';
import { ILinesEventVisitor } from './lines-event-visitor';

/**
 * One move completed and cleared `lines` lines at once (LIN-04); more than one is a combo (LIN-05). `cells` holds
 * every cell they emptied, once each: a cell where two of the lines cross is not repeated.
 */
export class LinesCleared extends GameEvent {
  constructor(
    readonly lines: number,
    readonly cells: readonly HexCoord[],
  ) {
    super();
  }

  accept(visitor: ILinesEventVisitor): void {
    visitor.linesCleared?.(this);
  }
}
