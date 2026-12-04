import { GameProgress } from './game-progress';
import { LevelRecord } from './level-record';

/**
 * Progress in a level-based variant (Hexa Fit, Hexa Sort): the best result on each level played.
 * `TStats` is the variant's stats, which carry their level number and state.
 */
export interface LevelProgress<TStats extends LevelRecord> extends GameProgress {
  /** At most one record per level, sorted by level number. */
  readonly levels: readonly TStats[];
}
