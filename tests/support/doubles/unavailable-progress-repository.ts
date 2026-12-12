import { IProgressRepository } from '@/application/ports/out/progress-repository';
import { GameProgress } from '@/domain/progress/game-progress';

/** Storage on the device that cannot be written, e.g. a full or corrupt database. */
export class UnavailableProgressRepository<
  TProgress extends GameProgress,
> implements IProgressRepository<TProgress> {
  constructor(private readonly stored: TProgress) {}

  async load(): Promise<TProgress> {
    return this.stored;
  }

  readonly save = async (): Promise<void> => {
    throw new Error('Progress storage unavailable');
  };
}
