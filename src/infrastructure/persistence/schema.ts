import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

/**
 * The device's database (FUN-09). One row per game holds its whole progress as JSON (team decision 2026-12-08):
 * the shape of each game's progress is the serializer's business, so a new game needs no new table or migration.
 */
export const progressTable = sqliteTable('progress', {
  gameId: text('game_id').primaryKey(),
  payload: text('payload').notNull(),
});
