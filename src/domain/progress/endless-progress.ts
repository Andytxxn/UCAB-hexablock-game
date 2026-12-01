/**
 * Progress in an endless variant (Hexa Lines, Hexa Merge): the stats of the best match. Which match is
 * best is the progress model's decision.
 */
export interface EndlessProgress<TStats> {
  /** Absent until the player finishes a first match. */
  readonly best?: TStats;
}
