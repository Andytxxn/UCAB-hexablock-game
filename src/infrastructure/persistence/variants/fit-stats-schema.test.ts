import { JsonProgressSerializer } from '../json-progress-serializer';
import { levelProgressSchema } from '../progress-schemas';
import { LevelState } from '@/domain/progress/level-state';
import { FitStats } from '@/domain/variants/hexa-fit/fit-stats';
import { fitStatsSchema } from './fit-stats-schema';

describe('fitStatsSchema', () => {
  it('should_restore_stars_moves_seconds_and_score_when_fit_progress_is_read_back', () => {
    // Arrange
    const serializer = new JsonProgressSerializer(levelProgressSchema(fitStatsSchema));
    const progress = {
      gameId: 'hexa-fit',
      levels: [
        new FitStats(1, LevelState.Completed, 3, 12, 45, 870),
        new FitStats(2, LevelState.Unlocked, 0, 30, 90, 0),
      ],
    };

    // Act
    const restored = serializer.deserialize(serializer.serialize(progress));

    // Assert
    expect(restored).toStrictEqual(progress);
  });
});
