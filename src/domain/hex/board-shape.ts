import { HexCoord } from './hex-coord';

/** Which cells a board has: a hexagon of some radius, a level's figure... */
export interface IBoardShape {
  contains(c: HexCoord): boolean;
  allCoords(): readonly HexCoord[];
}
