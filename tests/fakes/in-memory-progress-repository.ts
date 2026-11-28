import { IProgressRepository } from '@/application/ports/out/progress-repository';
import { GameId } from '@/domain/progress/game-id';
import { PlayerProgress } from '@/domain/progress/player-progress';

export class InMemoryProgressRepository implements IProgressRepository {
  private readonly stored = new Map<GameId, PlayerProgress>();

  constructor(...seed: PlayerProgress[]) {
    seed.forEach((progress) => this.stored.set(progress.gameId, progress));
  }

  async load(gameId: GameId): Promise<PlayerProgress> {
    return this.stored.get(gameId) ?? PlayerProgress.empty(gameId);
  }

  async save(progress: PlayerProgress): Promise<void> {
    this.stored.set(progress.gameId, progress);
  }
}
