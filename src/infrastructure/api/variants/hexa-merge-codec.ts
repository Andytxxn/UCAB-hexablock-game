import { MergeStats } from '@/domain/variants/hexa-merge/merge-stats';
import { HighScoreCodec } from '../progress/stats-codecs';

/** Hexa Merge's stats on the API: its score is all it measures. */
export const mergeHighScoreCodec: HighScoreCodec<MergeStats> = {
  scoreOf: (stats) => stats.score,
  fromScore: (score) => new MergeStats(score),
};
