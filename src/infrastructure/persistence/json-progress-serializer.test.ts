import { z } from 'zod';
import { LevelProgress } from '@/domain/progress/level-progress';
import { LevelState } from '@/domain/progress/level-state';
import { FixtureStats, levelProgress, levelRecord } from '../../../tests/fakes/progress-fixtures';
import { CorruptProgressError } from './corrupt-progress-error';
import { JsonProgressSerializer } from './json-progress-serializer';
import { levelProgressSchema } from './progress-schemas';

const FIT = 'hexa-fit';

/** How a variant would describe its stats: the fields, rebuilt into the class. */
const fixtureStatsSchema = z
  .object({
    number: z.number(),
    state: z.enum([LevelState.Unlocked, LevelState.Completed]),
    stars: z.number(),
    score: z.number(),
  })
  .transform(({ number, state, stars, score }) => new FixtureStats(number, state, stars, score));

const serializer = () =>
  new JsonProgressSerializer<LevelProgress<FixtureStats>>(levelProgressSchema(fixtureStatsSchema));

describe('JsonProgressSerializer', () => {
  it('should_read_back_the_same_progress_when_it_was_written', () => {
    // Arrange
    const progress = levelProgress(
      FIT,
      levelRecord(1, 3, 900, LevelState.Completed),
      levelRecord(2, 0, 40),
    );

    // Act
    const restored = serializer().deserialize(serializer().serialize(progress));

    // Assert
    expect(restored).toStrictEqual(progress);
  });

  it('should_reject_with_corrupt_progress_when_the_text_is_not_json', () => {
    // Arrange
    const text = '{ not json';

    // Act
    const read = () => serializer().deserialize(text);

    // Assert
    expect(read).toThrow(CorruptProgressError);
  });

  it('should_reject_with_corrupt_progress_when_a_record_misses_a_field', () => {
    // Arrange
    const text = JSON.stringify({
      gameId: FIT,
      levels: [{ number: 1, state: 'completed', stars: 3 }],
    });

    // Act
    const read = () => serializer().deserialize(text);

    // Assert
    expect(read).toThrow(CorruptProgressError);
  });
});
