import { LinesStats } from '@/domain/variants/hexa-lines/lines-stats';
import { HighScoreCodec } from '../progress/stats-codecs';

/** Hexa Lines' stats on the API: only the score travels; the streak of a finished match starts at 0. */
export const linesHighScoreCodec: HighScoreCodec<LinesStats> = {
  scoreOf: (stats) => stats.score,
  fromScore: (score) => new LinesStats(score, 0),
};
