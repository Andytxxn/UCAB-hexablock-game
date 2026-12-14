import { drizzle } from 'drizzle-orm/expo-sqlite';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import { openDatabaseAsync } from 'expo-sqlite';
import { ProgressDatabase } from '@/infrastructure/persistence/progress-database';
import migrations from '../../drizzle/migrations';

const DATABASE_NAME = 'hexablock.db';

let ready: Promise<ProgressDatabase> | undefined;

/**
 * The device's database (FUN-09), opened and brought up to date with the migrations in `drizzle/` the first time
 * a repository asks for it, so importing the composition root opens nothing. A failed open is tried again on the
 * next call.
 */
export function database(): Promise<ProgressDatabase> {
  ready ??= open().catch((error: unknown) => {
    ready = undefined;
    throw error;
  });
  return ready;
}

/** Opened asynchronously: on web SQLite runs in a worker, and `openDatabaseSync` throws until the worker has loaded. */
async function open(): Promise<ProgressDatabase> {
  const db = drizzle(await openDatabaseAsync(DATABASE_NAME));
  await migrate(db, migrations);
  return db;
}
