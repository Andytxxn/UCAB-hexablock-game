import { IProgressRepository } from '@/application/ports/out/progress-repository';
import { GameProgress } from '@/domain/progress/game-progress';
import { GameId } from '@/domain/shared/game-id';

/**
 * Provisional: keeps the progress in memory until the SQLite repository exists (FUN-09). Only the composition
 * root uses it, so replacing it is one `new` in `main/`, nothing else. It forgets everything when the app closes.
 */
export class InMemoryProgressRepository<
  TProgress extends GameProgress,
> implements IProgressRepository<TProgress> {
  private readonly stored = new Map<GameId, TProgress>();

  /** `empty` is the progress model's `empty`: what a game with nothing stored loads as. */
  constructor(private readonly empty: (gameId: GameId) => TProgress) {}

  async load(gameId: GameId): Promise<TProgress> {
    return this.stored.get(gameId) ?? this.empty(gameId);
  }

  async save(progress: TProgress): Promise<void> {
    this.stored.set(progress.gameId, progress);
  }
}
