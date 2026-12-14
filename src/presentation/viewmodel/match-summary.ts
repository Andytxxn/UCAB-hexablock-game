/**
 * What the end-of-match panel shows of a finished match, the same for every game: its score and, in a game
 * that awards them, its stars. Each variant's presenter builds it from the final stats that were saved.
 */
export interface MatchSummary {
  readonly score: number;
  /** Absent in a game without stars. */
  readonly stars?: number;
}
