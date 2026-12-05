import { IComparable } from '@/domain/progress/comparable';
import { EndlessProgressMapper } from './endless-progress-mapper';
import { HighScoreCodec } from './stats-codecs';

/** Stats of an endless match that rank by points, the way a variant's stats would. */
class Points implements IComparable<Points> {
  constructor(readonly value: number) {}

  isBetterThan(other: Points): boolean {
    return this.value > other.value;
  }
}

const pointsCodec: HighScoreCodec<Points> = {
  scoreOf: (points) => points.value,
  fromScore: (score) => new Points(score),
};

const GAME = 'hexa-merge';

const mapper = () => new EndlessProgressMapper(pointsCodec);

describe('EndlessProgressMapper', () => {
  it('should_send_the_score_of_the_best_match_as_high_score_when_there_is_a_best', () => {
    // Arrange
    const progress = { gameId: GAME, best: new Points(1500) };

    // Act
    const dto = mapper().toDto(progress);

    // Assert
    expect(dto).toEqual({ highScore: 1500, records: [] });
  });

  it('should_send_a_high_score_of_zero_when_there_is_no_best', () => {
    // Arrange
    const progress = { gameId: GAME };

    // Act
    const dto = mapper().toDto(progress);

    // Assert
    expect(dto).toEqual({ highScore: 0, records: [] });
  });

  it('should_build_the_best_from_the_high_score_when_the_api_has_one', () => {
    // Arrange
    const dto = { highScore: 2400, records: [] };

    // Act
    const progress = mapper().fromDto(GAME, dto);

    // Assert
    expect(progress).toEqual({ gameId: GAME, best: new Points(2400) });
  });

  it('should_have_no_best_when_the_api_high_score_is_zero', () => {
    // Arrange
    const dto = { highScore: 0, records: [] };

    // Act
    const progress = mapper().fromDto(GAME, dto);

    // Assert
    expect(progress).toEqual({ gameId: GAME });
  });
});
