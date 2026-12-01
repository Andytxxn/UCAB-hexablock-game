import { InvalidValueError } from '../shared/invalid-value-error';
import { FinalScore } from '../shared/final-score';
import { GameStatus } from '../shared/game-status';
import { Score } from '../shared/score';
import { GameId } from '../shared/game-id';
import { GameResult } from './game-result';

const gameId = GameId.of('hexa-lines');
const final = FinalScore.of(Score.of(300));

describe('GameResult', () => {
  it('should_throw_when_the_match_is_still_being_played', () => {
    // Arrange
    const outcome = GameStatus.Playing;

    // Act
    const create = () => GameResult.of({ gameId, outcome, finalScore: final });

    // Assert
    expect(create).toThrow(InvalidValueError);
  });

  it('should_have_no_level_when_the_variant_is_endless', () => {
    // Arrange
    const outcome = GameStatus.Lost;

    // Act
    const result = GameResult.of({ gameId, outcome, finalScore: final });

    // Assert
    expect(result.level).toBeNull();
    expect(result.finalScore.score.value).toBe(300);
  });
});
