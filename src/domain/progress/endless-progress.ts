import { GameProgress } from './game-progress';

/**
 * Progress in an endless variant (Hexa Lines, Hexa Merge): the stats of the best match. Which match is
 * best is the stats' own `isBetterThan`.
 */
export interface EndlessProgress<TStats> extends GameProgress {
  /** Absent until the player finishes a first match. */
  readonly best?: TStats;
}
