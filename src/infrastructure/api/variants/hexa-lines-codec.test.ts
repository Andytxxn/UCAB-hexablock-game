import { LinesStats } from '@/domain/variants/hexa-lines/lines-stats';
import { linesHighScoreCodec } from './hexa-lines-codec';

describe('linesHighScoreCodec', () => {
  it('should_read_the_score_when_sending_the_best_match', () => {
    // Arrange
    const best = new LinesStats(1200, 3);

    // Act
    const score = linesHighScoreCodec.scoreOf(best);

    // Assert
    expect(score).toBe(1200);
  });

  it('should_build_stats_with_the_score_and_no_streak_when_the_api_sends_a_high_score', () => {
    // Arrange
    const highScore = 1200;

    // Act
    const stats = linesHighScoreCodec.fromScore(highScore);

    // Assert
    expect(stats).toEqual(new LinesStats(1200, 0));
  });
});
