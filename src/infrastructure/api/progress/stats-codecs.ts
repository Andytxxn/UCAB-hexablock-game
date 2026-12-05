import { LevelRecord } from '@/domain/progress/level-record';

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

/** One level as the API keeps it, in the domain's terms: `completed` is already a `LevelState`. */
export interface LevelResult {
  readonly number: number;
  readonly state: LevelRecord['state'];
  readonly stars: number;
  readonly score: number;
}

/**
 * For a level-based variant: the API keeps stars and best score per level. The level number and state are
 * part of every `LevelRecord`, so the mapper reads them itself; a variant without stars reads 0.
 */
export interface LevelStatsCodec<TStats extends LevelRecord> {
  starsOf(stats: TStats): number;
  scoreOf(stats: TStats): number;
  fromResult(result: LevelResult): TStats;
}
