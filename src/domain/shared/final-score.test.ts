import { FinalScore, Stars } from './final-score';
import { InvalidValueError } from './invalid-value-error';
import { Score } from './score';

describe('Stars', () => {
  it.each([-1, 4, 2.5])('should_throw_when_stars_are_outside_0_to_3 (%p)', (value) => {
    // Arrange
    const raw = value;

    // Act
    const create = () => Stars.of(raw);

    // Assert
    expect(create).toThrow(InvalidValueError);
  });
});

describe('FinalScore', () => {
  it('should_have_no_stars_when_created_from_a_score_only', () => {
    // Arrange
    const score = Score.of(120);

    // Act
    const final = FinalScore.of(score);

    // Assert
    expect(final.score.value).toBe(120);
    expect(final.stars).toBeNull();
  });

  it('should_keep_the_stars_when_given', () => {
    // Arrange
    const score = Score.of(80);

    // Act
    const final = FinalScore.of(score, Stars.of(2));

    // Assert
    expect(final.stars?.value).toBe(2);
  });
});
