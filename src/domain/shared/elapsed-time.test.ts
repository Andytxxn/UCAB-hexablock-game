import { ElapsedTime } from './elapsed-time';
import { InvalidValueError } from './invalid-value-error';

describe('ElapsedTime', () => {
  it.each([-1, 2.5, Number.NaN])(
    'should_throw_when_millis_are_not_a_natural_number (%p)',
    (value) => {
      // Arrange
      const raw = value;

      // Act
      const create = () => ElapsedTime.ofMillis(raw);

      // Assert
      expect(create).toThrow(InvalidValueError);
    },
  );

  it('should_keep_the_millis_when_valid', () => {
    // Arrange
    const raw = 90_000;

    // Act
    const elapsed = ElapsedTime.ofMillis(raw);

    // Assert
    expect(elapsed.millis).toBe(90_000);
  });
});
