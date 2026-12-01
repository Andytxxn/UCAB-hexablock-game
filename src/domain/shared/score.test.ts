import { Score } from './score';

describe('Score', () => {
  it('should_be_zero_when_nothing_was_scored', () => {
    // Arrange
    const score = Score.zero();

    // Act
    const { value } = score;

    // Assert
    expect(value).toBe(0);
  });

  it('should_add_the_points_of_each_turn_when_added', () => {
    // Arrange
    const score = Score.zero();

    // Act
    const total = score.add(5).add(2);

    // Assert
    expect(total.value).toBe(7);
  });

  it('should_leave_the_original_unchanged_when_adding', () => {
    // Arrange
    const score = Score.zero();

    // Act
    score.add(3);

    // Assert
    expect(score.value).toBe(0);
  });

  it('should_throw_when_adding_negative_points', () => {
    // Arrange
    const score = Score.zero().add(5);

    // Act
    const add = () => score.add(-1);

    // Assert
    expect(add).toThrow(RangeError);
  });

  it('should_throw_when_adding_fractional_points', () => {
    // Arrange
    const score = Score.zero();

    // Act
    const add = () => score.add(1.5);

    // Assert
    expect(add).toThrow(RangeError);
  });
});
