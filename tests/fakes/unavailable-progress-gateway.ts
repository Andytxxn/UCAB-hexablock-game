import { IProgressGateway } from '@/application/ports/out/progress-gateway';
import { GameProgress } from '@/domain/progress/game-progress';

/** A backend that cannot be reached, e.g. without network. */
export class UnavailableProgressGateway<TProgress> implements IProgressGateway<TProgress> {
  async sync(): Promise<GameProgress<TProgress>> {
    throw new Error('Progress backend unavailable');
  }
}
