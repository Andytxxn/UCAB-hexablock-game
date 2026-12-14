import { resolve } from 'node:path';
import { DatabaseSync, SQLInputValue } from 'node:sqlite';
import { drizzle, SqliteRemoteDatabase } from 'drizzle-orm/sqlite-proxy';
import { migrate } from 'drizzle-orm/sqlite-proxy/migrator';

const MIGRATIONS = resolve(__dirname, '../../../drizzle');

/**
 * The device's database for Jest, where expo-sqlite cannot run: Node's own SQLite (`node:sqlite`) in memory,
 * reached through Drizzle's `sqlite-proxy` driver and built by the same migrations the app runs. The code under
 * test issues the same Drizzle queries as on the device; only the driver differs.
 */
export async function inMemoryDatabase(): Promise<SqliteRemoteDatabase> {
  const sqlite = new DatabaseSync(':memory:');
  const database = drizzle(async (sql, params: SQLInputValue[], method) => {
    const statement = sqlite.prepare(sql);
    if (method === 'run') {
      statement.run(...params);
      return { rows: [] };
    }
    // The proxy driver reads rows as arrays of column values; `get` expects one row, not a list.
    statement.setReturnArrays(true);
    const rows = statement.all(...params) as unknown as unknown[][];
    return { rows: method === 'get' ? rows[0] : rows };
  });
  await migrate(database, async (queries) => queries.forEach((query) => sqlite.exec(query)), {
    migrationsFolder: MIGRATIONS,
  });
  return database;
}
