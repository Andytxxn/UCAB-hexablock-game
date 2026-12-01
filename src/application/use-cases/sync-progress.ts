import { IUseCase } from '@/application/ports/in/use-case';
import { IProgressRepository } from '@/application/ports/out/progress-repository';
import { mergeProgress } from '@/domain/progress/progress-rules';
import { GameId } from '@/domain/shared/game-id';

export interface SyncProgressInput {
  readonly gameId: GameId;
}

/**
 * Brings the device and the backend to the same progress of one game. Both sides are loaded before
 * anything is written, so a failed load leaves both untouched. The conflict rule is
 * `mergeProgress`.
 */
export class SyncProgressUseCase implements IUseCase<SyncProgressInput, void> {
  constructor(
    private readonly local: IProgressRepository,
    private readonly remote: IProgressRepository,
  ) {}

  async execute({ gameId }: SyncProgressInput): Promise<void> {
    const [local, remote] = await Promise.all([this.local.load(gameId), this.remote.load(gameId)]);
    const merged = mergeProgress(local, remote);
    await Promise.all([this.local.save(merged), this.remote.save(merged)]);
  }
}
