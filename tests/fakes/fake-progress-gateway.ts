import { IProgressGateway } from '@/application/ports/out/progress-gateway';
import { GameProgress } from '@/domain/progress/game-progress';

/** A backend that answers every sync with the progress it was given, and records what it received. */
export class FakeProgressGateway<TProgress> implements IProgressGateway<TProgress> {
  readonly received: GameProgress<TProgress>[] = [];

  constructor(private readonly merged: GameProgress<TProgress>) {}

  async sync(progress: GameProgress<TProgress>): Promise<GameProgress<TProgress>> {
    this.received.push(progress);
    return this.merged;
  }
}
