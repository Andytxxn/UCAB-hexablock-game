import { z } from 'zod';
import { endlessProgressSchema } from './progress-schemas';

const HEXA_MERGE = 'hexa-merge';

const points = z.number();

describe('endlessProgressSchema', () => {
  it('should_read_no_best_when_the_player_never_finished_a_match', () => {
    // Arrange
    const stored = { gameId: HEXA_MERGE };

    // Act
    const progress = endlessProgressSchema(points).parse(stored);

    // Assert
    expect(progress).toStrictEqual({ gameId: HEXA_MERGE });
  });

  it('should_read_the_best_match_when_one_was_stored', () => {
    // Arrange
    const stored = { gameId: HEXA_MERGE, best: 2048 };

    // Act
    const progress = endlessProgressSchema(points).parse(stored);

    // Assert
    expect(progress).toStrictEqual({ gameId: HEXA_MERGE, best: 2048 });
  });
});
