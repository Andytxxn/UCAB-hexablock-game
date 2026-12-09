import { HexCoord } from '@/domain/hex/hex-coord';

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Bounds {
  readonly width: number;
  readonly height: number;
  /** Add it to a cell's pixel to draw the whole board inside [0, width] × [0, height]. */
  readonly origin: Point;
}

const SQRT3 = Math.sqrt(3);

/** Preferred height of one token of a stack, as a fraction of `size`. */
const TOKEN_THICKNESS = 0.12;
/** The most a stack's top face rises above its cell, as a fraction of `size`: a fixed margin, so nothing moves. */
const MAX_STACK_LIFT = 1;

/**
 * Where each cell of a board goes on screen: pointy-top cells with r growing downwards, as HexDirection
 * assumes. Pure geometry, no React, so every variant's board is laid out by the same code.
 * Source: Red Blob Games, "Hexagonal Grids", hex to pixel (https://www.redblobgames.com/grids/hexagons/).
 */
export class HexLayout {
  /** `size` is the distance from a cell's centre to any of its corners, in pixels. */
  constructor(readonly size: number) {}

  /** The centre of the cell, with (0, 0) at the origin. */
  toPixel(c: HexCoord): Point {
    return { x: this.size * SQRT3 * (c.q + c.r / 2), y: this.size * 1.5 * c.r };
  }

  /**
   * The cell whose hexagon holds `p`, the inverse of `toPixel`. The fractional axial coordinate is rounded in
   * cube coordinates (s = −q − r): round all three, then recompute the one that moved most from the other two,
   * so a point near a corner never lands on a cell it is not in.
   * Source: Red Blob Games, "Hexagonal Grids", pixel to hex and hex rounding.
   */
  fromPixel(p: Point): HexCoord {
    const q = ((SQRT3 / 3) * p.x - p.y / 3) / this.size;
    const r = ((2 / 3) * p.y) / this.size;
    const s = -q - r;
    let rq = Math.round(q);
    let rr = Math.round(r);
    const rs = Math.round(s);
    const dq = Math.abs(rq - q);
    const dr = Math.abs(rr - r);
    const ds = Math.abs(rs - s);
    if (dq > dr && dq > ds) rq = -rr - rs;
    else if (dr > ds) rr = -rq - rs;
    return HexCoord.of(rq, rr);
  }

  /**
   * The largest cell size, at most `maxSize`, at which every cell of `coords` fits in `maxWidth` pixels.
   * The width of the bounds grows linearly with the size, so it is the width at size 1 scaled.
   */
  static fitting(coords: Iterable<HexCoord>, maxWidth: number, maxSize: number): number {
    return Math.min(maxSize, maxWidth / new HexLayout(1).bounds(coords).width);
  }

  /** The 6 corners of the cell centred at `center`, starting at 30° (pointy-top). */
  corners(center: Point): Point[] {
    return [0, 1, 2, 3, 4, 5].map((i) => {
      const angle = (Math.PI / 180) * (60 * i - 30);
      return {
        x: center.x + this.size * Math.cos(angle),
        y: center.y + this.size * Math.sin(angle),
      };
    });
  }

  /**
   * The height of one token in a stack of `count`: TOKEN_THICKNESS of the size, thinner when the stack would
   * otherwise rise more than MAX_STACK_LIFT, so no stack is ever taller than the margin kept for it.
   */
  tokenThickness(count: number): number {
    const preferred = TOKEN_THICKNESS * this.size;
    return count <= 1 ? preferred : Math.min(preferred, (MAX_STACK_LIFT * this.size) / (count - 1));
  }

  /**
   * The centre of each token's top face in a stack of `count` on the cell centred at `center`, bottom first:
   * the bottom token is on the cell itself and each one above it is one tokenThickness higher.
   */
  stack(center: Point, count: number): Point[] {
    const thickness = this.tokenThickness(count);
    return Array.from({ length: count }, (_, i) => ({ x: center.x, y: center.y - i * thickness }));
  }

  /**
   * The side band seen under a token's face centred at `center`: its three lower corners (30°, 90°, 150°) and
   * the same three moved `thickness` down, which is what gives the token its volume.
   */
  side(center: Point, thickness: number): Point[] {
    const [right, bottom, left] = this.corners(center);
    const down = (p: Point): Point => ({ x: p.x, y: p.y + thickness });
    return [right, bottom, left, down(left), down(bottom), down(right)];
  }

  /**
   * The size of the box that holds every cell of `coords`, and the shift that puts it at (0, 0). With `stacked`,
   * it also keeps room for stacks of tokens: the most a stack rises on top and one token's side at the bottom. The
   * room is the same however tall the stacks are now, so a board or a piece never moves when a stack grows.
   */
  bounds(coords: Iterable<HexCoord>, stacked = false): Bounds {
    const halfWidth = (SQRT3 / 2) * this.size;
    const centers = [...coords].map((c) => this.toPixel(c));
    const minX = Math.min(...centers.map((p) => p.x)) - halfWidth;
    const maxX = Math.max(...centers.map((p) => p.x)) + halfWidth;
    const above = stacked ? MAX_STACK_LIFT * this.size : 0;
    const below = stacked ? TOKEN_THICKNESS * this.size : 0;
    const minY = Math.min(...centers.map((p) => p.y)) - this.size - above;
    const maxY = Math.max(...centers.map((p) => p.y)) + this.size + below;
    return { width: maxX - minX, height: maxY - minY, origin: { x: -minX, y: -minY } };
  }
}

/** What `boardBounds` reads of a view: the cells and pieces, and whether any of them is drawn as a stack. */
type StackedCells = {
  readonly cells: readonly { readonly coord: HexCoord; readonly layers?: readonly string[] }[];
  readonly pieces: readonly ({ readonly layers?: readonly string[] } | undefined)[];
};

/**
 * The box of the board of a view. It keeps room for stacks when any cell or piece on offer has layers, so a game
 * whose pieces are stacks has it from the first turn, before a stack is on the board. BoardRenderer draws with it
 * and PlayArea finds the cell under a drop or a tap with it, so both use one origin.
 */
export function boardBounds(layout: HexLayout, view: StackedCells): Bounds {
  const stacked =
    view.cells.some((cell) => cell.layers !== undefined) ||
    view.pieces.some((piece) => piece?.layers !== undefined);
  return layout.bounds(
    view.cells.map((cell) => cell.coord),
    stacked,
  );
}
