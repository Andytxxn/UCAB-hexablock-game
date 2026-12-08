import { LevelProgress } from '@/domain/progress/level-progress';
import { LevelProgressModel } from '@/domain/progress/level-progress-model';
import { LevelState } from '@/domain/progress/level-state';
import { FitStats } from '@/domain/variants/hexa-fit/fit-stats';
import { inMemoryDatabase } from '../../../tests/support/in-memory-database';
import { JsonProgressSerializer } from './json-progress-serializer';
import { levelProgressSchema } from './progress-schemas';
import { SqliteProgressRepository } from './sqlite-progress-repository';
import { fitStatsSchema } from './variants/fit-stats-schema';

const FIT = 'hexa-fit';
const SORT = 'hexa-sort';

const repository = async () => {
  const database = await inMemoryDatabase();
  return new SqliteProgressRepository<LevelProgress<FitStats>>(
    async () => database,
    new JsonProgressSerializer(levelProgressSchema(fitStatsSchema)),
    (gameId) => new LevelProgressModel<FitStats>().empty(gameId),
  );
};

const progressWith = (gameId: string, ...levels: FitStats[]): LevelProgress<FitStats> => ({
  gameId,
  levels,
});

const completedLevel = (number: number, score: number) =>
  new FitStats(number, LevelState.Completed, 3, 12, 45, score);

describe('SqliteProgressRepository', () => {
  it('should_load_the_empty_progress_when_the_game_was_never_saved', async () => {
    // Arrange
    const progress = await repository();

    // Act
    const loaded = await progress.load(FIT);

    // Assert
    expect(loaded).toStrictEqual(progressWith(FIT));
  });

  it('should_load_the_saved_progress_when_the_game_was_saved', async () => {
    // Arrange
    const progress = await repository();
    await progress.save(progressWith(FIT, completedLevel(1, 870)));

    // Act
    const loaded = await progress.load(FIT);

    // Assert
    expect(loaded).toStrictEqual(progressWith(FIT, completedLevel(1, 870)));
  });

  it('should_load_the_latest_progress_when_the_game_was_saved_twice', async () => {
    // Arrange
    const progress = await repository();
    await progress.save(progressWith(FIT, completedLevel(1, 870)));
    await progress.save(progressWith(FIT, completedLevel(1, 870), completedLevel(2, 500)));

    // Act
    const loaded = await progress.load(FIT);

    // Assert
    expect(loaded).toStrictEqual(progressWith(FIT, completedLevel(1, 870), completedLevel(2, 500)));
  });

  it('should_keep_each_game_apart_when_two_games_are_saved', async () => {
    // Arrange
    const progress = await repository();
    await progress.save(progressWith(FIT, completedLevel(1, 870)));
    await progress.save(progressWith(SORT, completedLevel(4, 100)));

    // Act
    const loaded = await progress.load(FIT);

    // Assert
    expect(loaded).toStrictEqual(progressWith(FIT, completedLevel(1, 870)));
  });
});
