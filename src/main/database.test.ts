import { progressTable } from '@/infrastructure/persistence/schema';
import { database } from './database';

jest.mock(
  'expo-sqlite',
  () => jest.requireActual('../../tests/fakes/web-expo-sqlite').webExpoSqlite,
);

describe('database', () => {
  it('should_open_the_migrated_database_when_the_sqlite_web_worker_is_still_loading', async () => {
    // Arrange: expo-sqlite is replaced by its web behaviour (see tests/fakes/web-expo-sqlite.ts)

    // Act
    const db = await database();

    // Assert
    expect(await db.select().from(progressTable)).toEqual([]);
  });
});
