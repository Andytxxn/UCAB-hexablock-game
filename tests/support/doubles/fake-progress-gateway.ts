import { IProgressGateway } from '@/application/ports/out/progress-gateway';
import { GameProgress } from '@/domain/progress/game-progress';

/** A backend that answers every sync with the progress it was given, and records what it received. */
export class FakeProgressGateway<
  TProgress extends GameProgress,
> implements IProgressGateway<TProgress> {
  readonly received: TProgress[] = [];

  constructor(private readonly merged: TProgress) {}

  async sync(progress: TProgress): Promise<TProgress> {
    this.received.push(progress);
    return this.merged;
  }
}
