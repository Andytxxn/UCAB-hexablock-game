import { InvalidValueError } from './invalid-value-error';
import { Points, Score } from './score';

describe('Points', () => {
  it.each([-1, 1.5, Number.NaN])(
    'should_throw_when_points_are_not_a_natural_number (%p)',
    (value) => {
      // Arrange
      const raw = value;

      // Act
      const create = () => Points.of(raw);

      // Assert
      expect(create).toThrow(InvalidValueError);
    },
  );
});

describe('Score', () => {
  it.each([-1, 0.5, Number.POSITIVE_INFINITY])(
    'should_throw_when_score_is_not_a_natural_number (%p)',
    (value) => {
      // Arrange
      const raw = value;

      // Act
      const create = () => Score.of(raw);

      // Assert
      expect(create).toThrow(InvalidValueError);
    },
  );

  it('should_return_a_new_score_with_the_sum_when_points_are_added', () => {
    // Arrange
    const score = Score.of(10);

    // Act
    const result = score.add(Points.of(5));

    // Assert
    expect(result.value).toBe(15);
    expect(score.value).toBe(10);
  });

  it('should_be_equal_when_values_are_equal', () => {
    // Arrange
    const a = Score.of(7);

    // Act
    const equal = a.equals(Score.of(7));

    // Assert
    expect(equal).toBe(true);
  });

  it.each([
    [900, 1200],
    [1200, 900],
  ])('should_keep_the_higher_score_when_taking_the_max (%p, %p)', (a, b) => {
    // Arrange
    const left = Score.of(a);

    // Act
    const max = left.max(Score.of(b));

    // Assert
    expect(max.value).toBe(1200);
  });
});
