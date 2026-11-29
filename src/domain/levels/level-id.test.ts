import { InvalidValueError } from '../shared/invalid-value-error';
import { LevelId } from './level-id';

describe('LevelId', () => {
  it.each(['', '   '])('should_throw_when_id_is_blank (%p)', (value) => {
    // Arrange
    const raw = value;

    // Act
    const create = () => LevelId.of(raw);

    // Assert
    expect(create).toThrow(InvalidValueError);
  });

  it('should_be_equal_when_values_are_equal', () => {
    // Arrange
    const a = LevelId.of('fit-1');

    // Act
    const equal = a.equals(LevelId.of('fit-1'));

    // Assert
    expect(equal).toBe(true);
  });
});
