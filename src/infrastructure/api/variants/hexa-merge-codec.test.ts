import { MergeStats } from '@/domain/variants/hexa-merge/merge-stats';
import { mergeHighScoreCodec } from './hexa-merge-codec';

describe('mergeHighScoreCodec', () => {
  it('should_read_the_score_when_sending_the_best_match', () => {
    // Arrange
    const best = new MergeStats(2048);

    // Act
    const score = mergeHighScoreCodec.scoreOf(best);

    // Assert
    expect(score).toBe(2048);
  });

  it('should_build_stats_with_the_score_when_the_api_sends_a_high_score', () => {
    // Arrange
    const highScore = 2048;

    // Act
    const stats = mergeHighScoreCodec.fromScore(highScore);

    // Assert
    expect(stats).toEqual(new MergeStats(2048));
  });
});
