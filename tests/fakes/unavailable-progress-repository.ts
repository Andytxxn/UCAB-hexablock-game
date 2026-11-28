import { IProgressRepository } from '@/application/ports/out/progress-repository';
import { PlayerProgress } from '@/domain/progress/player-progress';

/** A repository whose backing store cannot be reached, e.g. the remote one without network. */
export class UnavailableProgressRepository implements IProgressRepository {
  async load(): Promise<PlayerProgress> {
    throw new Error('Progress store unavailable');
  }

  async save(): Promise<void> {
    throw new Error('Progress store unavailable');
  }
}
