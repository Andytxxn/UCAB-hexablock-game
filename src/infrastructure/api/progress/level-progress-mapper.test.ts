import {
  FixtureStats,
  levelProgress,
  levelRecord,
  noLevels,
} from '../../../../tests/fakes/progress-fixtures';
import { LevelState } from '@/domain/progress/level-state';
import { LevelProgressMapper } from './level-progress-mapper';
import { LevelStatsCodec } from './stats-codecs';

const fixtureCodec: LevelStatsCodec<FixtureStats> = {
  starsOf: (stats) => stats.stars,
  scoreOf: (stats) => stats.score,
  fromResult: ({ number, state, stars, score }) => new FixtureStats(number, state, stars, score),
};

const FIT = 'hexa-fit';

const completed = LevelState.Completed;

const mapper = () => new LevelProgressMapper(fixtureCodec);

describe('LevelProgressMapper', () => {
  it('should_send_one_api_record_per_level_when_levels_were_played', () => {
    // Arrange
    const progress = levelProgress(FIT, levelRecord(1, 3, 900, completed), levelRecord(2, 0, 40));

    // Act
    const dto = mapper().toDto(progress);

    // Assert
    expect(dto.records).toEqual([
      { number: 1, stars: 3, bestScore: 900, completed: true },
      { number: 2, stars: 0, bestScore: 40, completed: false },
    ]);
  });

  it('should_send_a_high_score_of_zero_when_the_game_is_level_based', () => {
    // Arrange
    const progress = levelProgress(FIT, levelRecord(1, 3, 900, completed));

    // Act
    const dto = mapper().toDto(progress);

    // Assert
    expect(dto.highScore).toBe(0);
  });

  it('should_build_the_stats_of_each_level_when_the_api_sends_records', () => {
    // Arrange
    const dto = {
      highScore: 0,
      records: [
        { number: 1, stars: 2, bestScore: 300, completed: true },
        { number: 2, stars: 1, bestScore: 80, completed: false },
      ],
    };

    // Act
    const progress = mapper().fromDto(FIT, dto);

    // Assert
    expect(progress).toEqual(
      levelProgress(FIT, levelRecord(1, 2, 300, completed), levelRecord(2, 1, 80)),
    );
  });

  it('should_keep_levels_sorted_by_number_when_the_api_sends_them_unsorted', () => {
    // Arrange
    const dto = {
      highScore: 0,
      records: [
        { number: 3, stars: 1, bestScore: 50, completed: false },
        { number: 1, stars: 2, bestScore: 300, completed: true },
      ],
    };

    // Act
    const progress = mapper().fromDto(FIT, dto);

    // Assert
    expect(progress.levels.map(({ number }) => number)).toEqual([1, 3]);
  });

  it('should_have_no_levels_when_the_api_has_no_records', () => {
    // Arrange
    const dto = { highScore: 0, records: [] };

    // Act
    const progress = mapper().fromDto(FIT, dto);

    // Assert
    expect(progress).toEqual(noLevels(FIT));
  });
});
