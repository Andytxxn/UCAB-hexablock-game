import { LevelRecord } from './level-record';

/** Progress in a level-based variant (Hexa Fit, Hexa Sort): the best result on each level played. */
export interface LevelProgress<TStats> {
  /** At most one record per level, sorted by level number. */
  readonly levels: readonly LevelRecord<TStats>[];
}
