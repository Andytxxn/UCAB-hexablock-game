import { SortStats } from '@/domain/variants/hexa-sort/sort-stats';
import { LevelStatsCodec } from '../progress/stats-codecs';

/** Hexa Sort's stats on the API: only the score travels. The game has no stars, so it sends 0. */
export const sortLevelCodec: LevelStatsCodec<SortStats> = {
  starsOf: () => 0,
  scoreOf: (stats) => stats.score,
  fromResult: ({ number, state, score }) => new SortStats(number, state, score),
};
