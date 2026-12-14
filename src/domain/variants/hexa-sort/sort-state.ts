import { GameState } from '../../engine/game-state';
import { SeededDrawCursor } from '../../pieces/piece-source';
import { HexBoard } from '../../hex/hex-board';
import { ColorStack } from './color-stack';

/**
 * The state of Hexa Sort: the board, the one stack on offer (team decision 2026-12-04), the seed and draw
 * count of the next one and the goals met so far (SRT-05).
 */
export class SortState extends GameState<ColorStack> {
  constructor(
    board: HexBoard<ColorStack>,
    turn: number,
    readonly offered: ColorStack,
    readonly cursor: SeededDrawCursor,
    readonly goalsMet: number,
  ) {
    super(board, turn);
  }

  copy(): SortState {
    return new SortState(this.board.copy(), this.turn, this.offered, this.cursor, this.goalsMet);
  }
}
