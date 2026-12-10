import { GameState } from '../../engine/game-state';
import { SeededDrawCursor } from '../../pieces/piece-source';
import { HexBoard } from '../../hex/hex-board';
import { Color } from './color';
import { Tray } from '../../engine/tray';
import { TrayPiece } from './tray-piece';

/** The state of Hexa Lines: the board, the tray on offer and the seed and draw count of the next tray. */
export class LinesState extends GameState<Color> {
  constructor(
    board: HexBoard<Color>,
    turn: number,
    readonly tray: Tray<TrayPiece>,
    readonly cursor: SeededDrawCursor,
  ) {
    super(board, turn);
  }

  copy(): LinesState {
    return new LinesState(this.board.copy(), this.turn, this.tray, this.cursor);
  }
}
