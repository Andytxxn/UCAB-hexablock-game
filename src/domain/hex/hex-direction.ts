/**
 * One of the 6 directions from a cell to its neighbours, as an axial step (dq, dr). Names assume
 * pointy-top cells drawn with r growing downwards; the domain only relies on the steps.
 * Source: Red Blob Games, "Hexagonal Grids" (https://www.redblobgames.com/grids/hexagons/).
 */
export class HexDirection {
  static readonly East = new HexDirection(1, 0);
  static readonly NorthEast = new HexDirection(1, -1);
  static readonly NorthWest = new HexDirection(0, -1);
  static readonly West = new HexDirection(-1, 0);
  static readonly SouthWest = new HexDirection(-1, 1);
  static readonly SouthEast = new HexDirection(0, 1);

  /** Counterclockwise, starting East: each one is the previous one rotated 60°. */
  static readonly ALL: readonly HexDirection[] = [
    HexDirection.East,
    HexDirection.NorthEast,
    HexDirection.NorthWest,
    HexDirection.West,
    HexDirection.SouthWest,
    HexDirection.SouthEast,
  ];

  /** One direction per axis of the board: every line of cells runs along one of them. */
  static readonly AXES: readonly HexDirection[] = [
    HexDirection.East,
    HexDirection.NorthEast,
    HexDirection.NorthWest,
  ];

  private constructor(
    readonly dq: number,
    readonly dr: number,
  ) {}
}
