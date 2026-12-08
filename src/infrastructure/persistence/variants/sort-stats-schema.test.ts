import { JsonProgressSerializer } from '../json-progress-serializer';
import { levelProgressSchema } from '../progress-schemas';
import { LevelState } from '@/domain/progress/level-state';
import { SortStats } from '@/domain/variants/hexa-sort/sort-stats';
import { sortStatsSchema } from './sort-stats-schema';

describe('sortStatsSchema', () => {
  it('should_restore_state_and_score_when_sort_progress_is_read_back', () => {
    // Arrange
    const serializer = new JsonProgressSerializer(levelProgressSchema(sortStatsSchema));
    const progress = {
      gameId: 'hexa-sort',
      levels: [
        new SortStats(1, LevelState.Completed, 640),
        new SortStats(2, LevelState.Unlocked, 120),
      ],
    };

    // Act
    const restored = serializer.deserialize(serializer.serialize(progress));

    // Assert
    expect(restored).toStrictEqual(progress);
  });
});
