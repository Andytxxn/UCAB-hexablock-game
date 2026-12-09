import { HexDirection } from '@/domain/hex/hex-direction';

/** One of the 6 directions of the board, as a test writes it. */
export type Direction = 'east' | 'north-east' | 'north-west' | 'west' | 'south-west' | 'south-east';

export const DIRECTIONS: Record<Direction, HexDirection> = {
  east: HexDirection.East,
  'north-east': HexDirection.NorthEast,
  'north-west': HexDirection.NorthWest,
  west: HexDirection.West,
  'south-west': HexDirection.SouthWest,
  'south-east': HexDirection.SouthEast,
};
