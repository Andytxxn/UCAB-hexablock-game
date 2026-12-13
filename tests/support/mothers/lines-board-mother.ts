import { HexBoard } from '@/domain/hex/hex-board';
import { HexagonShape } from '@/domain/hex/hexagon-shape';
import { Color } from '@/domain/variants/hexa-lines/color';

import { Cell, coordOf } from '../cell';

/** One of the 3 axes of the board, named by the direction its lines run in. */
export type Axis = 'east' | 'north-east' | 'north-west';

/** The line through the centre of a board of radius 2 on each axis, without the centre. */
// prettier-ignore
const AROUND_THE_CENTRE: Record<Axis, readonly Cell[]> = {
  'east': [[-2, 0], [-1, 0], [1, 0], [2, 0]],
  'north-east': [[-2, 2], [-1, 1], [1, -1], [2, -2]],
  'north-west': [[0, -2], [0, -1], [0, 1], [0, 2]],
};

/** Object Mother: Hexa Lines boards in the positions the rules care about. Radius 2 unless told. */
export class LinesBoardMother {
  static empty(radius = 2): HexBoard<Color> {
    return HexBoard.empty<Color>(new HexagonShape(radius));
  }

  /** The line through the centre on each of these axes is full except for the centre. */
  static withLinesMissingOnlyTheCentre(axes: readonly Axis[]): HexBoard<Color> {
    return LinesBoardMother.alsoFilling(
      LinesBoardMother.empty(),
      axes.flatMap((axis) => AROUND_THE_CENTRE[axis]),
    );
  }

  /** A copy of `board` with these cells filled too. */
  static alsoFilling(board: HexBoard<Color>, cells: readonly Cell[]): HexBoard<Color> {
    const filled = board.copy();
    for (const cell of cells) filled.set(coordOf(cell), 'color9');
    return filled;
  }
}
