import { LevelRecord } from './level-record';
import { InvalidProgressError } from './progress-errors';

const valid = { number: 1, stars: 2, bestScore: 500, completed: false };

describe('LevelRecord', () => {
  it.each([
    { field: 'stars below 0', props: { ...valid, stars: -1 } },
    { field: 'stars above 3', props: { ...valid, stars: 4 } },
    { field: 'fractional stars', props: { ...valid, stars: 1.5 } },
    { field: 'negative best score', props: { ...valid, bestScore: -1 } },
    { field: 'level number 0', props: { ...valid, number: 0 } },
  ])('should_throw_when_values_are_invalid ($field)', ({ props }) => {
    // Arrange
    const invalid = props;

    // Act
    const create = () => LevelRecord.create(invalid);

    // Assert
    expect(create).toThrow(InvalidProgressError);
  });

  it('should_keep_highest_stars_and_score_and_completed_when_merging_same_level', () => {
    // Arrange
    const local = LevelRecord.create({ number: 4, stars: 3, bestScore: 500, completed: false });
    const remote = LevelRecord.create({ number: 4, stars: 1, bestScore: 900, completed: true });

    // Act
    const merged = local.merge(remote);

    // Assert
    expect({ ...merged }).toEqual({ number: 4, stars: 3, bestScore: 900, completed: true });
  });
});
