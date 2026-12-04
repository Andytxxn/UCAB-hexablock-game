import { IPieceSource, SeededDrawCursor } from '../../engine/piece-source';
import { IRandom } from '../../engine/random';
import { HexBoard } from '../../hex/hex-board';
import { NumberTile } from './number-tile';

/**
 * Drops a new tile on a random empty cell (MRG-04): the source picks the tile, then one more draw picks the
 * cell. Used for the starting tiles and after every slide, so both draw the same way.
 */
export class TileDrop {
  constructor(
    private readonly random: IRandom,
    private readonly tiles: IPieceSource<NumberTile, SeededDrawCursor>,
  ) {}

  /** Puts the tile on `board` (a copy the caller owns) and returns the cursor after both draws. */
  into(board: HexBoard<NumberTile>, at: SeededDrawCursor): SeededDrawCursor {
    // A random source never runs out.
    const { piece, next } = this.tiles.draw(at)!;
    const empty = [...board.coords()].filter((c) => board.isEmpty(c));
    board.set(empty[Math.floor(this.random.at(next.seed, next.draw) * empty.length)], piece);
    return { ...next, draw: next.draw + 1 };
  }
}
