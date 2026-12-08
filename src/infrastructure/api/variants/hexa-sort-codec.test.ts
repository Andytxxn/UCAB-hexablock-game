import { LevelState } from '@/domain/progress/level-state';
import { SortStats } from '@/domain/variants/hexa-sort/sort-stats';
import { sortLevelCodec } from './hexa-sort-codec';

const completed = LevelState.Completed;

describe('sortLevelCodec', () => {
  it('should_send_no_stars_when_sending_a_level_record', () => {
    // Arrange
    const record = new SortStats(2, completed, 640);

    // Act
    const stars = sortLevelCodec.starsOf(record);

    // Assert
    expect(stars).toBe(0);
  });

  it('should_read_the_score_when_sending_a_level_record', () => {
    // Arrange
    const record = new SortStats(2, completed, 640);

    // Act
    const score = sortLevelCodec.scoreOf(record);

    // Assert
    expect(score).toBe(640);
  });

  it('should_build_stats_with_the_level_state_and_score_when_the_api_sends_a_level_result', () => {
    // Arrange
    const result = { number: 2, state: completed, stars: 0, score: 640 } as const;

    // Act
    const stats = sortLevelCodec.fromResult(result);

    // Assert
    expect(stats).toEqual(new SortStats(2, completed, 640));
  });
});
