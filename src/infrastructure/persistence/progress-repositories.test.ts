import { LevelState } from '@/domain/progress/level-state';
import { MergeStats } from '@/domain/variants/hexa-merge/merge-stats';
import { SortStats } from '@/domain/variants/hexa-sort/sort-stats';
import { inMemoryDatabase } from '../../../tests/support/in-memory-database';
import { endlessProgressRepository, levelProgressRepository } from './progress-repositories';
import { mergeStatsSchema } from './variants/merge-stats-schema';
import { sortStatsSchema } from './variants/sort-stats-schema';

describe('endlessProgressRepository', () => {
  it('should_load_no_best_match_when_the_game_was_never_saved', async () => {
    // Arrange
    const database = await inMemoryDatabase();
    const progress = endlessProgressRepository(async () => database, mergeStatsSchema);

    // Act
    const loaded = await progress.load('hexa-merge');

    // Assert
    expect(loaded).toStrictEqual({ gameId: 'hexa-merge' });
  });

  it('should_load_the_best_match_when_it_was_saved', async () => {
    // Arrange
    const database = await inMemoryDatabase();
    const progress = endlessProgressRepository(async () => database, mergeStatsSchema);
    await progress.save({ gameId: 'hexa-merge', best: new MergeStats(2048) });

    // Act
    const loaded = await progress.load('hexa-merge');

    // Assert
    expect(loaded).toStrictEqual({ gameId: 'hexa-merge', best: new MergeStats(2048) });
  });
});

describe('levelProgressRepository', () => {
  it('should_load_no_levels_when_the_game_was_never_saved', async () => {
    // Arrange
    const database = await inMemoryDatabase();
    const progress = levelProgressRepository(async () => database, sortStatsSchema);

    // Act
    const loaded = await progress.load('hexa-sort');

    // Assert
    expect(loaded).toStrictEqual({ gameId: 'hexa-sort', levels: [] });
  });

  it('should_load_the_level_records_when_they_were_saved', async () => {
    // Arrange
    const database = await inMemoryDatabase();
    const progress = levelProgressRepository(async () => database, sortStatsSchema);
    const levels = [new SortStats(1, LevelState.Completed, 640)];
    await progress.save({ gameId: 'hexa-sort', levels });

    // Act
    const loaded = await progress.load('hexa-sort');

    // Assert
    expect(loaded).toStrictEqual({ gameId: 'hexa-sort', levels });
  });
});
