import { IUseCase } from '@/application/ports/in/use-case';
import { SyncProgressInput } from '@/application/use-cases/sync-progress';
import { GameId } from '@/domain/shared/game-id';

/** Stands in for SyncProgress: keeps every game it was asked to sync and, if given an error, rejects with it. */
export class RecordingSyncProgress implements IUseCase<SyncProgressInput, void> {
  readonly synced: GameId[] = [];

  constructor(private readonly failure?: Error) {}

  async execute({ gameId }: SyncProgressInput): Promise<void> {
    this.synced.push(gameId);
    if (this.failure) {
      throw this.failure;
    }
  }
}
