import { BaseSQLiteDatabase } from 'drizzle-orm/sqlite-core';

/**
 * The device's database as the repositories see it: any Drizzle SQLite database. On the device it is
 * expo-sqlite's driver (synchronous); in Jest, Node's SQLite through the proxy driver (asynchronous). The
 * repositories always `await` their queries, which works with both.
 */
export type ProgressDatabase = BaseSQLiteDatabase<'sync' | 'async', unknown>;
