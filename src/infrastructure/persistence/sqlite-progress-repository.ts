import { eq } from 'drizzle-orm';
import { IProgressRepository } from '@/application/ports/out/progress-repository';
import { GameProgress } from '@/domain/progress/game-progress';
import { GameId } from '@/domain/shared/game-id';
import { ProgressDatabase } from './progress-database';
import { IProgressSerializer } from './progress-serializer';
import { progressTable } from './schema';

/**
 * The progress of one kind of game on the device (FUN-09), written once for every game: one row per game, its
 * progress as text. The injected serializer knows the shape of that progress, so this class never asks which
 * game it stores. The database is asked for on each call, not in the constructor, so building the repository opens
 * nothing: the composition root can build it at import time and the database opens and migrates on first use.
 */
export class SqliteProgressRepository<
  TProgress extends GameProgress,
> implements IProgressRepository<TProgress> {
  /**
   * `database` gives the database ready for queries (opened and migrated). `empty` is the progress model's
   * `empty`: what a game with nothing stored loads as.
   */
  constructor(
    private readonly database: () => Promise<ProgressDatabase>,
    private readonly serializer: IProgressSerializer<TProgress>,
    private readonly empty: (gameId: GameId) => TProgress,
  ) {}

  async load(gameId: GameId): Promise<TProgress> {
    const database = await this.database();
    const rows = await database
      .select({ payload: progressTable.payload })
      .from(progressTable)
      .where(eq(progressTable.gameId, gameId));
    return rows.length ? this.serializer.deserialize(rows[0].payload) : this.empty(gameId);
  }

  async save(progress: TProgress): Promise<void> {
    const payload = this.serializer.serialize(progress);
    const database = await this.database();
    await database
      .insert(progressTable)
      .values({ gameId: progress.gameId, payload })
      .onConflictDoUpdate({ target: progressTable.gameId, set: { payload } });
  }
}
