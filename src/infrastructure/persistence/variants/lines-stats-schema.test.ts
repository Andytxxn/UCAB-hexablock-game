import { JsonProgressSerializer } from '../json-progress-serializer';
import { endlessProgressSchema } from '../progress-schemas';
import { LinesStats } from '@/domain/variants/hexa-lines/lines-stats';
import { linesStatsSchema } from './lines-stats-schema';

describe('linesStatsSchema', () => {
  it('should_restore_score_and_streak_when_lines_progress_is_read_back', () => {
    // Arrange
    const serializer = new JsonProgressSerializer(endlessProgressSchema(linesStatsSchema));
    const progress = { gameId: 'hexa-lines', best: new LinesStats(1200, 3) };

    // Act
    const restored = serializer.deserialize(serializer.serialize(progress));

    // Assert
    expect(restored).toStrictEqual(progress);
  });
});
