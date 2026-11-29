import { InvalidValueError } from './invalid-value-error';
import { Stars } from './stars';

describe('Stars', () => {
  it.each([-1, 4, 2.5])('should_throw_when_stars_are_outside_0_to_3 (%p)', (value) => {
    // Arrange
    const raw = value;

    // Act
    const create = () => Stars.of(raw);

    // Assert
    expect(create).toThrow(InvalidValueError);
  });

  it.each([
    [1, 3],
    [3, 1],
  ])('should_keep_the_higher_stars_when_taking_the_max (%p, %p)', (a, b) => {
    // Arrange
    const left = Stars.of(a);

    // Act
    const max = left.max(Stars.of(b));

    // Assert
    expect(max.value).toBe(3);
  });
});
