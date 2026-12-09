import { IProgressRepository } from '@/application/ports/out/progress-repository';
import { GameProgress } from '@/domain/progress/game-progress';
import { GameId } from '@/domain/shared/game-id';

export class InMemoryProgressRepository<
  TProgress extends GameProgress,
> implements IProgressRepository<TProgress> {
  private readonly stored = new Map<string, TProgress>();

  /** `empty` gives what a game with nothing stored loads as, like a progress model's `empty`. */
  constructor(
    private readonly empty: (gameId: GameId) => TProgress,
    ...seed: TProgress[]
  ) {
    seed.forEach((progress) => this.stored.set(progress.gameId, progress));
  }

  async load(gameId: GameId): Promise<TProgress> {
    return this.stored.get(gameId) ?? this.empty(gameId);
  }

  async save(progress: TProgress): Promise<void> {
    this.stored.set(progress.gameId, progress);
  }
}
