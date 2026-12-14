import { HexBoard } from '@/domain/hex/hex-board';
import { HexagonShape } from '@/domain/hex/hexagon-shape';
import { ColorStack } from '@/domain/variants/hexa-sort/color-stack';

import { Cell, coordOf } from '../cell';

/** Tokens of one colour in a row. A stack is written as its runs from bottom to top: `[2, 'color6'], [8, 'color1']`. */
export type Run = readonly [tokens: number, color: string];

/** Object Mother: Hexa Sort stacks and boards of radius 2 in the positions the rules care about. */
export class SortBoardMother {
  static stack(runs: readonly Run[]): ColorStack {
    return ColorStack.of(runs.flatMap(([tokens, color]) => Array<string>(tokens).fill(color)));
  }

  static empty(): HexBoard<ColorStack> {
    return HexBoard.empty<ColorStack>(new HexagonShape(2));
  }

  /** A copy of `board` with one more stack. */
  static alsoWith(
    board: HexBoard<ColorStack>,
    cell: Cell,
    runs: readonly Run[],
  ): HexBoard<ColorStack> {
    const withStack = board.copy();
    withStack.set(coordOf(cell), SortBoardMother.stack(runs));
    return withStack;
  }

  /** Every cell but the centre holds one color4 token, a colour no level of the tests deals. */
  static fullExceptTheCentre(): HexBoard<ColorStack> {
    const board = SortBoardMother.empty();
    for (const c of board.coords()) {
      if (c.q !== 0 || c.r !== 0) board.set(c, SortBoardMother.stack([[1, 'color4']]));
    }
    return board;
  }
}
