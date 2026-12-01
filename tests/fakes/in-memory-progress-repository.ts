import { IProgressRepository } from '@/application/ports/out/progress-repository';
import { GameProgress } from '@/domain/progress/game-progress';
import { GameId } from '@/domain/shared/game-id';

export class InMemoryProgressRepository<TProgress> implements IProgressRepository<TProgress> {
  private readonly stored = new Map<string, GameProgress<TProgress>>();

  /** `empty` is what a game with nothing stored loads as. */
  constructor(
    private readonly empty: TProgress,
    ...seed: GameProgress<TProgress>[]
  ) {
    seed.forEach((progress) => this.stored.set(progress.gameId, progress));
  }

  async load(gameId: GameId): Promise<GameProgress<TProgress>> {
    return this.stored.get(gameId) ?? { gameId, progress: this.empty };
  }

  async save(progress: GameProgress<TProgress>): Promise<void> {
    this.stored.set(progress.gameId, progress);
  }
}
