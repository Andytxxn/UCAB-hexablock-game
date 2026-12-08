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

/**
 * One step of Sutherland–Hodgman: keeps the part of the convex polygon `points` on the `inside` side of the
 * horizontal line y = `lineY`, adding the point where each edge crosses it.
 */
function clipY(points: readonly Point[], inside: (p: Point) => boolean, lineY: number): Point[] {
  const kept: Point[] = [];
  points.forEach((current, i) => {
    const previous = points[(i + points.length - 1) % points.length];
    if (inside(current) !== inside(previous)) {
      const t = (lineY - previous.y) / (current.y - previous.y);
      kept.push({ x: previous.x + t * (current.x - previous.x), y: lineY });
    }
    if (inside(current)) kept.push(current);
  });
  return kept;
}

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
   * The cell centred at `center` cut into `count` horizontal bands of equal height, from the bottom vertex up:
   * the first band is the lowest on screen. Each band is the hexagon clipped to its y range, as a polygon.
   * Source: Sutherland–Hodgman polygon clipping, against the two lines y = low and y = high.
   */
  bands(center: Point, count: number): Point[][] {
    const hexagon = this.corners(center);
    const step = (2 * this.size) / count;
    const bottom = center.y + this.size;
    return Array.from({ length: count }, (_, i) => {
      const high = bottom - i * step;
      const low = high - step;
      return clipY(
        clipY(hexagon, (p) => p.y <= high, high),
        (p) => p.y >= low,
        low,
      );
    });
  }

  /** The size of the box that holds every cell of `coords`, and the shift that puts it at (0, 0). */
  bounds(coords: Iterable<HexCoord>): Bounds {
    const halfWidth = (SQRT3 / 2) * this.size;
    const centers = [...coords].map((c) => this.toPixel(c));
    const minX = Math.min(...centers.map((p) => p.x)) - halfWidth;
    const maxX = Math.max(...centers.map((p) => p.x)) + halfWidth;
    const minY = Math.min(...centers.map((p) => p.y)) - this.size;
    const maxY = Math.max(...centers.map((p) => p.y)) + this.size;
    return { width: maxX - minX, height: maxY - minY, origin: { x: -minX, y: -minY } };
  }
}
