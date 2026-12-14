import { HexBoard } from '@/domain/hex/hex-board';
import { HexagonShape } from '@/domain/hex/hexagon-shape';
import { NumberTile } from '@/domain/variants/hexa-merge/number-tile';

import { Cell, coordOf } from '../cell';

/** Object Mother: Hexa Merge boards in the positions the rules care about. Radius 2 unless told. */
export class MergeBoardMother {
  static empty(radius = 2): HexBoard<NumberTile> {
    return HexBoard.empty<NumberTile>(new HexagonShape(radius));
  }

  /** A copy of `board` with one more tile. */
  static alsoWith(board: HexBoard<NumberTile>, value: number, cell: Cell): HexBoard<NumberTile> {
    const withTile = board.copy();
    withTile.set(coordOf(cell), new NumberTile(value));
    return withTile;
  }

  /**
   * A board of radius 1 (7 cells) with the centre empty. Sliding east moves the 64 into the centre and
   * merges nothing; the new tile, a 2, then fills the last cell and no two neighbours are equal.
   */
  static oneSlideEastFromNoMoveLeft(): HexBoard<NumberTile> {
    // prettier-ignore
    const tiles: readonly (readonly [number, Cell])[] = [
      [64, [-1, 0]], [4, [1, 0]], [8, [1, -1]], [4, [0, -1]], [4, [-1, 1]], [8, [0, 1]],
    ];
    return tiles.reduce(
      (board, [value, cell]) => MergeBoardMother.alsoWith(board, value, cell),
      MergeBoardMother.empty(1),
    );
  }
}
