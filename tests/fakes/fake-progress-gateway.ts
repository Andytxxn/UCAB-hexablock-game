import { IProgressGateway } from '@/application/ports/out/progress-gateway';
import { PlayerProgress } from '@/domain/progress/player-progress';

/** A backend that answers every sync with the progress it was given, and records what it received. */
export class FakeProgressGateway implements IProgressGateway {
  readonly received: PlayerProgress[] = [];

  constructor(private readonly merged: PlayerProgress) {}

  async sync(progress: PlayerProgress): Promise<PlayerProgress> {
    this.received.push(progress);
    return this.merged;
  }
}
