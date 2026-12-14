import { StackShape } from './random-stack-source';
import { SortPoints } from './sort-scoring';

/**
 * What can change in Hexa Sort for every level without touching its classes (ENG-09): the factory takes it
 * in its constructor. What changes from one level to the next is in the `SortLevel`.
 */
export interface SortConfig {
  readonly radius: number;
  /** Tokens of one colour on top that clear a stack (SRT-04). */
  readonly clearAt: number;
  readonly stacks: StackShape;
  readonly points: SortPoints;
}

/** Team decisions 2026-12-04 (README, "Hexa Sort"). */
export const DEFAULT_SORT_CONFIG: SortConfig = {
  radius: 2,
  clearAt: 10,
  stacks: { minHeight: 2, maxHeight: 6, maxRuns: 3 },
  points: { clearedToken: 10, transferredToken: 1 },
};
