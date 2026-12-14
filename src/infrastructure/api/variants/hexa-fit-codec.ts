import { FitStats } from '@/domain/variants/hexa-fit/fit-stats';
import { LevelStatsCodec } from '../progress/stats-codecs';

/**
 * Hexa Fit's stats on the API: stars and score travel. The API does not keep moves or seconds, so a record that
 * comes back from a sync has both at 0 (team decision 2026-12-08: FUN-09 asks only for levels, stars and scores).
 */
export const fitLevelCodec: LevelStatsCodec<FitStats> = {
  starsOf: (stats) => stats.stars,
  scoreOf: (stats) => stats.score,
  fromResult: ({ number, state, stars, score }) => new FitStats(number, state, stars, 0, 0, score),
};
