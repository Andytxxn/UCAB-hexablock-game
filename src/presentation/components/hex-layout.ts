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
