import { LevelRecord } from './level-record';

/**
 * Progress in a level-based variant (Hexa Fit, Hexa Sort): the best result on each level played.
 * `TRecord` is the variant's stats, which carry their level number and state.
 */
export interface LevelProgress<TRecord extends LevelRecord> {
  /** At most one record per level, sorted by level number. */
  readonly levels: readonly TRecord[];
}
