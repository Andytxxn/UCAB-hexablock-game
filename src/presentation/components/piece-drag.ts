import { HexCoord } from '@/domain/hex/hex-coord';

import { HexLayout, Point } from './hex-layout';

/**
 * Where a dragged piece is drawn, which board cell it lands on and which cell a tap hits, from the same numbers,
 * so what the player sees over the board is where the piece falls and what a tap touches. Every point is in one
 * frame (the play area's): the finger, the anchor and the board's origin. Pure geometry, no React.
 */
export class PieceDrag {
  /** `layout` is the board's, so the dragged piece has the board's cell size; `lift` is in pixels. */
  constructor(
    private readonly layout: HexLayout,
    private readonly lift: number,
  ) {}

  /**
   * The centre of the piece's anchor cell. The finger holds the piece by its centroid, `lift` pixels above
   * it so the finger does not hide it. The anchor is (0, 0) in `cells`, so its pixel is the origin.
   */
  anchorAt(finger: Point, cells: readonly HexCoord[]): Point {
    const centers = cells.map((c) => this.layout.toPixel(c));
    const centroidX = centers.reduce((sum, p) => sum + p.x, 0) / centers.length;
    const centroidY = centers.reduce((sum, p) => sum + p.y, 0) / centers.length;
    return { x: finger.x - centroidX, y: finger.y - this.lift - centroidY };
  }

  /** The board cell under the anchor. `boardOrigin` is where the centre of board cell (0, 0) is. */
  cellAt(finger: Point, cells: readonly HexCoord[], boardOrigin: Point): HexCoord {
    return this.cellUnder(this.anchorAt(finger, cells), boardOrigin);
  }

  /** The board cell under `point` (a tap, or a dragged piece's anchor), with the board's origin as in cellAt. */
  cellUnder(point: Point, boardOrigin: Point): HexCoord {
    return this.layout.fromPixel({ x: point.x - boardOrigin.x, y: point.y - boardOrigin.y });
  }
}
