import { InvalidValueError } from '../shared/invalid-value-error';
import { LevelNumber } from './level-number';

describe('LevelNumber', () => {
  it.each([0, -1, 1.5])('should_throw_when_number_is_not_an_integer_from_1 (%p)', (value) => {
    // Arrange
    const raw = value;

    // Act
    const create = () => LevelNumber.of(raw);

    // Assert
    expect(create).toThrow(InvalidValueError);
  });

  it('should_be_equal_when_values_are_equal', () => {
    // Arrange
    const a = LevelNumber.of(4);

    // Act
    const equal = a.equals(LevelNumber.of(4));

    // Assert
    expect(equal).toBe(true);
  });
});
