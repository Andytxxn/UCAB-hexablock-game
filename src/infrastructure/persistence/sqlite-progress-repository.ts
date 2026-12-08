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
 * game it stores.
 */
export class SqliteProgressRepository<
  TProgress extends GameProgress,
> implements IProgressRepository<TProgress> {
  /** `empty` is the progress model's `empty`: what a game with nothing stored loads as. */
  constructor(
    private readonly database: ProgressDatabase,
    private readonly serializer: IProgressSerializer<TProgress>,
    private readonly empty: (gameId: GameId) => TProgress,
  ) {}

  async load(gameId: GameId): Promise<TProgress> {
    const rows = await this.database
      .select({ payload: progressTable.payload })
      .from(progressTable)
      .where(eq(progressTable.gameId, gameId));
    return rows.length ? this.serializer.deserialize(rows[0].payload) : this.empty(gameId);
  }

  async save(progress: TProgress): Promise<void> {
    const payload = this.serializer.serialize(progress);
    await this.database
      .insert(progressTable)
      .values({ gameId: progress.gameId, payload })
      .onConflictDoUpdate({ target: progressTable.gameId, set: { payload } });
  }
}
