import { Weighted } from '../../engine/random-piece-source';

/**
 * What can change in Hexa Merge without touching its classes (ENG-09): the factory takes it in its
 * constructor, so another board size or target is a new config, not a code change.
 */
export interface MergeConfig {
  readonly radius: number;
  readonly startingTiles: number;
  /** The tile that wins the match (MRG-05). */
  readonly target: number;
  /** The values a new tile can have and their relative chances (MRG-04). */
  readonly newTiles: readonly Weighted<number>[];
}

/** Team decisions 2026-12-03 (README, "Hexa Merge"): reach 2048; a new tile is a 2 three times in four. */
export const DEFAULT_MERGE_CONFIG: MergeConfig = {
  radius: 2,
  startingTiles: 2,
  target: 2048,
  newTiles: [
    { piece: 2, weight: 3 },
    { piece: 4, weight: 1 },
  ],
};
