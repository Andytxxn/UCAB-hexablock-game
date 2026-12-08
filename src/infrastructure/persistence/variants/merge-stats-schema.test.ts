import { JsonProgressSerializer } from '../json-progress-serializer';
import { endlessProgressSchema } from '../progress-schemas';
import { MergeStats } from '@/domain/variants/hexa-merge/merge-stats';
import { mergeStatsSchema } from './merge-stats-schema';

describe('mergeStatsSchema', () => {
  it('should_restore_the_score_when_merge_progress_is_read_back', () => {
    // Arrange
    const serializer = new JsonProgressSerializer(endlessProgressSchema(mergeStatsSchema));
    const progress = { gameId: 'hexa-merge', best: new MergeStats(2048) };

    // Act
    const restored = serializer.deserialize(serializer.serialize(progress));

    // Assert
    expect(restored).toStrictEqual(progress);
  });
});
