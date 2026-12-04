import { SeededDrawCursor } from '../../engine/piece-source';
import { RandomPieceSource } from '../../engine/random-piece-source';
import { IRandom } from '../../engine/random';
import { HexBoard } from '../../hex/hex-board';
import { NumberTile } from './number-tile';

/**
 * Drops a new tile on a random empty cell (MRG-04): two draws in a row, the tile from its source and then the
 * cell from the empty ones, an even catalogue. Used for the starting tiles and after every slide.
 */
export class TileDrop {
  constructor(
    private readonly random: IRandom,
    private readonly tiles: RandomPieceSource<NumberTile>,
  ) {}

  /** Puts the tile on `board` (a copy the caller owns) and returns the cursor after both draws. */
  into(board: HexBoard<NumberTile>, at: SeededDrawCursor): SeededDrawCursor {
    const tile = this.tiles.draw(at);
    const empty = [...board.coords()].filter((c) => board.isEmpty(c));
    const cell = new RandomPieceSource(
      this.random,
      empty.map((c) => ({ piece: c, weight: 1 })),
    ).draw(tile.next);
    board.set(cell.piece, tile.piece);
    return cell.next;
  }
}
