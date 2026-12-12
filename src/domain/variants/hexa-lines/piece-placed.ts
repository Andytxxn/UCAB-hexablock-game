import { GameEvent } from '../../engine/game-event';
import { HexCoord } from '../../hex/hex-coord';
import { Color } from './color';

/** A piece of `color` went on the board, covering `cells` (LIN-08 scores one point for each). */
export class PiecePlaced extends GameEvent {
  constructor(
    readonly cells: readonly HexCoord[],
    readonly color: Color,
  ) {
    super();
  }
}
