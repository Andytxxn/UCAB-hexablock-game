/**
 * What a variant contributes so its stats can travel to and from the API: reading the values the API keeps
 * and building stats back from them. The progress mappers do the rest, once for every variant.
 */

/** For an endless variant: the API keeps only the best match's score. */
export interface HighScoreCodec<TStats> {
  scoreOf(stats: TStats): number;
  /** Stats of a match that scored `score`; what the API does not keep starts from its initial value. */
  fromScore(score: number): TStats;
}
