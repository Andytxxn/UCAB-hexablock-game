import { IProgressRepository } from '@/application/ports/out/progress-repository';
import { GameId } from '@/domain/shared/game-id';
import { PlayerProgress } from '@/domain/progress/player-progress';
import { emptyProgress } from '@/domain/progress/progress-rules';

export class InMemoryProgressRepository implements IProgressRepository {
  private readonly stored = new Map<string, PlayerProgress>();

  constructor(...seed: PlayerProgress[]) {
    seed.forEach((progress) => this.stored.set(progress.gameId, progress));
  }

  async load(gameId: GameId): Promise<PlayerProgress> {
    return this.stored.get(gameId) ?? emptyProgress(gameId);
  }

  async save(progress: PlayerProgress): Promise<void> {
    this.stored.set(progress.gameId, progress);
  }
}
