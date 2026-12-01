/** Result of a finished match: its score and, for the variants that award them, its stars (0 to 3). */
export interface FinalScore {
  readonly score: number;
  readonly stars: number | null;
}
