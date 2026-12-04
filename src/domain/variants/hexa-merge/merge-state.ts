import { GameState } from '../../engine/game-state';
import { SeededDrawCursor } from '../../engine/piece-source';
import { HexBoard } from '../../hex/hex-board';
import { NumberTile } from './number-tile';

/** The state of Hexa Merge: the board and the seed and draw count of its new tiles, so undo rewinds them. */
export class MergeState extends GameState<NumberTile> {
  constructor(
    board: HexBoard<NumberTile>,
    turn: number,
    readonly cursor: SeededDrawCursor,
  ) {
    super(board, turn);
  }

  copy(): MergeState {
    return new MergeState(this.board.copy(), this.turn, this.cursor);
  }
}
