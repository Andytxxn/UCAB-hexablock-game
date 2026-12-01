import { IProgressGateway } from '@/application/ports/out/progress-gateway';
import { PlayerProgress } from '@/domain/progress/player-progress';

/** A backend that cannot be reached, e.g. without network. */
export class UnavailableProgressGateway implements IProgressGateway {
  async sync(): Promise<PlayerProgress> {
    throw new Error('Progress backend unavailable');
  }
}
