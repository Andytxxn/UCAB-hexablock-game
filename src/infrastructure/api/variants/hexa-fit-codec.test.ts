import { LevelState } from '@/domain/progress/level-state';
import { FitStats } from '@/domain/variants/hexa-fit/fit-stats';
import { fitLevelCodec } from './hexa-fit-codec';

const completed = LevelState.Completed;

describe('fitLevelCodec', () => {
  it('should_read_the_stars_when_sending_a_level_record', () => {
    // Arrange
    const record = new FitStats(4, completed, 3, 12, 45, 870);

    // Act
    const stars = fitLevelCodec.starsOf(record);

    // Assert
    expect(stars).toBe(3);
  });

  it('should_read_the_score_when_sending_a_level_record', () => {
    // Arrange
    const record = new FitStats(4, completed, 3, 12, 45, 870);

    // Act
    const score = fitLevelCodec.scoreOf(record);

    // Assert
    expect(score).toBe(870);
  });

  it('should_build_stats_with_no_moves_or_seconds_when_the_api_sends_a_level_result', () => {
    // Arrange
    const result = { number: 4, state: completed, stars: 3, score: 870 } as const;

    // Act
    const stats = fitLevelCodec.fromResult(result);

    // Assert
    expect(stats).toEqual(new FitStats(4, completed, 3, 0, 0, 870));
  });
});
