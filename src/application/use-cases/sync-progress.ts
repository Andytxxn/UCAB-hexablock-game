import { GameProgress } from '@/domain/progress/game-progress';
import { IUseCase } from '@/application/ports/in/use-case';
import { IProgressGateway } from '@/application/ports/out/progress-gateway';
import { IProgressRepository } from '@/application/ports/out/progress-repository';
import { GameId } from '@/domain/shared/game-id';

export interface SyncProgressInput {
  readonly gameId: GameId;
}

/**
 * Brings the device and the backend to the same progress of one game: sends the local progress, and the
 * backend merges it with its own (the conflict rule lives only there) and returns the result, which
 * replaces the local one. A failed request leaves the local progress untouched.
 */
export class SyncProgressUseCase<TProgress extends GameProgress> implements IUseCase<
  SyncProgressInput,
  void
> {
  constructor(
    private readonly local: IProgressRepository<TProgress>,
    private readonly backend: IProgressGateway<TProgress>,
  ) {}

  async execute({ gameId }: SyncProgressInput): Promise<void> {
    const merged = await this.backend.sync(await this.local.load(gameId));
    await this.local.save(merged);
  }
}
