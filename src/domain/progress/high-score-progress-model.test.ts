import { IComparable } from './comparable';
import { HighScoreProgressModel } from './high-score-progress-model';

/** Stats of an endless match that rank by points, the way a variant's stats would. */
class Points implements IComparable<Points> {
  constructor(readonly value: number) {}

  isBetterThan(other: Points): boolean {
    return this.value > other.value;
  }
}

const GAME = 'hexa-merge';

describe('HighScoreProgressModel', () => {
  it('should_have_no_best_match_in_the_game_when_the_player_has_never_played', () => {
    // Arrange
    const model = new HighScoreProgressModel<Points>();

    // Act
    const progress = model.empty(GAME);

    // Assert
    expect(progress).toEqual({ gameId: GAME });
  });

  it('should_keep_the_first_match_as_best_when_there_was_no_best', () => {
    // Arrange
    const model = new HighScoreProgressModel<Points>();

    // Act
    const progress = model.record(model.empty(GAME), new Points(40));

    // Assert
    expect(progress.best?.value).toBe(40);
  });

  it('should_replace_the_best_when_the_new_match_is_better', () => {
    // Arrange
    const model = new HighScoreProgressModel<Points>();

    // Act
    const progress = model.record({ gameId: GAME, best: new Points(40) }, new Points(90));

    // Assert
    expect(progress.best?.value).toBe(90);
  });

  it('should_keep_the_best_when_the_new_match_is_not_better', () => {
    // Arrange
    const model = new HighScoreProgressModel<Points>();

    // Act
    const progress = model.record({ gameId: GAME, best: new Points(90) }, new Points(30));

    // Assert
    expect(progress.best?.value).toBe(90);
  });

  it('should_keep_the_game_id_when_a_match_is_recorded', () => {
    // Arrange
    const model = new HighScoreProgressModel<Points>();

    // Act
    const progress = model.record({ gameId: GAME, best: new Points(40) }, new Points(90));

    // Assert
    expect(progress.gameId).toBe(GAME);
  });
});
