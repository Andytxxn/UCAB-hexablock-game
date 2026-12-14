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

/** The room something is given on screen, in pixels. */
export interface Room {
  readonly width: number;
  readonly height: number;
}

const SQRT3 = Math.sqrt(3);

/** Preferred height of one token of a stack, as a fraction of `size`. */
const TOKEN_THICKNESS = 0.12;
/** The most a stack's top face rises above its cell, as a fraction of `size`: a fixed margin, so nothing moves. */
const MAX_STACK_LIFT = 1;
/**
 * Room kept around every box for the outline of its outer cells, in pixels: half of the widest outline drawn.
 * Without it the drawing cuts the outer half of those outlines and the cells on the edge look thinner.
 */
const OUTLINE_ROOM = 1;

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
   * The largest cell size, at most `maxSize`, at which the box of `coords` (`bounds`, with `stacked` as there)
   * fits in `room`, by its width and by its height. The box grows linearly with the size, so it is the box at
   * size 1 scaled.
   */
  static fitting(coords: Iterable<HexCoord>, room: Room, maxSize: number, stacked = false): number {
    // The room for the outline does not grow with the size: it is taken out of both sides of each division.
    const unit = new HexLayout(1).bounds(coords, stacked);
    return Math.max(
      0,
      Math.min(
        maxSize,
        (room.width - 2 * OUTLINE_ROOM) / (unit.width - 2 * OUTLINE_ROOM),
        (room.height - 2 * OUTLINE_ROOM) / (unit.height - 2 * OUTLINE_ROOM),
      ),
    );
  }

  /**
   * The largest cell size, at most `maxSize`, at which the turning boxes of pieces with these `spans` (measured
   * at size 1) fit in `room`: side by side, `gap` cells apart, in its width, and the tallest of them in its
   * height. `stacked` is as in `turningBox`.
   */
  static fittingRow(
    spans: readonly number[],
    room: Room,
    maxSize: number,
    gap: number,
    stacked = false,
  ): number {
    const cells = spans.reduce((sum, span) => sum + span + SQRT3, 0) + gap * (spans.length - 1);
    const tallest =
      new HexLayout(1).turningBox(Math.max(...spans), stacked).height - 2 * OUTLINE_ROOM;
    return Math.max(
      0,
      Math.min(
        maxSize,
        (room.width - 2 * OUTLINE_ROOM * spans.length) / cells,
        (room.height - 2 * OUTLINE_ROOM) / tallest,
      ),
    );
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
   * Every side also keeps OUTLINE_ROOM, so the outline of the outer cells is drawn whole.
   */
  bounds(coords: Iterable<HexCoord>, stacked = false): Bounds {
    const halfWidth = (SQRT3 / 2) * this.size;
    const centers = [...coords].map((c) => this.toPixel(c));
    const minX = Math.min(...centers.map((p) => p.x)) - halfWidth - OUTLINE_ROOM;
    const maxX = Math.max(...centers.map((p) => p.x)) + halfWidth + OUTLINE_ROOM;
    const minY = Math.min(...centers.map((p) => p.y)) - this.size - this.above(stacked);
    const maxY = Math.max(...centers.map((p) => p.y)) + this.size + this.below(stacked);
    return { width: maxX - minX, height: maxY - minY, origin: { x: -minX, y: -minY } };
  }

  /**
   * The longest distance between the centres of two cells of `coords`, in pixels. Turning the piece does not
   * change it, which is what makes `turningBox` the same for every way a piece faces.
   */
  span(coords: readonly HexCoord[]): number {
    const centers = coords.map((c) => this.toPixel(c));
    return Math.max(
      0,
      ...centers.flatMap((a) => centers.map((b) => Math.hypot(a.x - b.x, a.y - b.y))),
    );
  }

  /**
   * The size of a box that holds a piece whose `span` is given whichever way it is turned: no piece is wider
   * or taller than its span plus one cell. A slot of this size never changes when its piece turns, so nothing
   * around it moves. `stacked` and the outline's room are as in `bounds`.
   */
  turningBox(span: number, stacked = false): { width: number; height: number } {
    return {
      width: span + SQRT3 * this.size + 2 * OUTLINE_ROOM,
      height: span + 2 * this.size + this.above(stacked) + this.below(stacked),
    };
  }

  private above(stacked: boolean): number {
    return OUTLINE_ROOM + (stacked ? MAX_STACK_LIFT * this.size : 0);
  }

  private below(stacked: boolean): number {
    return OUTLINE_ROOM + (stacked ? TOKEN_THICKNESS * this.size : 0);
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
  return layout.bounds(
    view.cells.map((cell) => cell.coord),
    isStacked(view),
  );
}

/** The largest cell size, at most `maxSize`, at which the box of the board of a view (`boardBounds`) fits in `room`. */
export function boardCellSize(view: StackedCells, room: Room, maxSize: number): number {
  return HexLayout.fitting(
    view.cells.map((cell) => cell.coord),
    room,
    maxSize,
    isStacked(view),
  );
}

function isStacked(view: StackedCells): boolean {
  return (
    view.cells.some((cell) => cell.layers !== undefined) ||
    view.pieces.some((piece) => piece?.layers !== undefined)
  );
}
