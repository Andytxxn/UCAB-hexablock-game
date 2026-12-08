import { DatabaseSync, SQLInputValue } from 'node:sqlite';

/**
 * expo-sqlite as it behaves on web, over Node's SQLite in memory: the database runs in a web worker that loads
 * asynchronously, so `openDatabaseSync` throws until it has loaded, while `openDatabaseAsync` waits for it.
 * Only the statement calls Drizzle's expo-sqlite driver makes are implemented.
 */
export const webExpoSqlite = {
  openDatabaseSync(): never {
    throw new Error('The SQLite web worker has not finished loading.');
  },

  async openDatabaseAsync(): Promise<FakeExpoDatabase> {
    return new FakeExpoDatabase(new DatabaseSync(':memory:'));
  },
};

class FakeExpoDatabase {
  constructor(private readonly sqlite: DatabaseSync) {}

  prepareSync(sql: string) {
    const statement = this.sqlite.prepare(sql);
    return {
      executeSync: (params: SQLInputValue[] = []) => {
        const reads = statement.columns().length > 0;
        const rows = reads ? (statement.all(...params) as Record<string, unknown>[]) : [];
        const result = reads ? { changes: 0, lastInsertRowid: 0 } : statement.run(...params);
        return {
          changes: Number(result.changes),
          lastInsertRowId: Number(result.lastInsertRowid),
          getAllSync: () => rows,
          getFirstSync: () => rows[0] ?? null,
        };
      },
      executeForRawResultSync: (params: SQLInputValue[] = []) => {
        statement.setReturnArrays(true);
        const rows = statement.all(...params);
        return { getAllSync: () => rows };
      },
    };
  }
}
