import { Color } from './color';

/** One shape of the catalogue, as plain data so a new piece is a config change (ENG-09). */
export interface LinesShape {
  /** Axial (q, r) cells of the polyhex, 1 to 5 of them (LIN-02). */
  readonly cells: readonly (readonly [number, number])[];
  readonly color: Color;
  /** Relative chance of the shape, split evenly among the ways it can face. */
  readonly weight: number;
}

/** What can change in Hexa Lines without touching its classes (ENG-09): the factory takes it in its constructor. */
export interface LinesConfig {
  readonly radius: number;
  readonly traySize: number;
  /** Points per line cleared, before the combo and streak multipliers (LIN-08). */
  readonly lineBonus: number;
  /** Multiplies the streak in the line bonus: 1 leaves it as it is, 2 doubles it (LIN-08). */
  readonly streakMultiplier: number;
  readonly shapes: readonly LinesShape[];
}

/**
 * Team decisions 2026-12-04 (README, "Hexa Lines"): 8 shapes, 24 pieces once every orientation counts,
 * weighted towards the small ones; a line is worth 10 and the streak counts as it is.
 */
export const DEFAULT_LINES_CONFIG: LinesConfig = {
  radius: 4,
  traySize: 3,
  lineBonus: 10,
  streakMultiplier: 1,
  // prettier-ignore
  shapes: [
    { cells: [[0, 0]], color: 'color1', weight: 2 },
    { cells: [[0, 0], [1, 0]], color: 'color2', weight: 3 },
    { cells: [[0, 0], [1, 0], [2, 0]], color: 'color3', weight: 2 },
    { cells: [[0, 0], [1, 0], [0, 1]], color: 'color4', weight: 2 },
    { cells: [[0, 0], [1, 0], [1, 1]], color: 'color5', weight: 2 },
    { cells: [[0, 0], [1, 0], [2, 0], [3, 0]], color: 'color6', weight: 1 },
    { cells: [[0, 0], [1, 0], [0, 1], [1, 1]], color: 'color7', weight: 2 },
    { cells: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], color: 'color8', weight: 1 },
  ],
};
