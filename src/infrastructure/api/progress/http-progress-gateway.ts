import { IProgressGateway } from '@/application/ports/out/progress-gateway';
import { GameProgress } from '@/domain/progress/game-progress';
import { progressSchema } from '../api-schemas';
import { HttpClient } from '../http-client';
import { IProgressMapper } from './progress-mapper';

/**
 * Progress sync with UCAB-hexablock-api, one class for every game: the injected mapper turns the device's
 * progress shape into the API's and back. The merged progress keeps the game id that was synced.
 */
export class HttpProgressGateway<
  TProgress extends GameProgress,
> implements IProgressGateway<TProgress> {
  constructor(
    private readonly http: HttpClient,
    private readonly mapper: IProgressMapper<TProgress>,
  ) {}

  async sync(progress: TProgress): Promise<TProgress> {
    const { gameId } = progress;
    const path = `/games/${encodeURIComponent(gameId)}/progress`;
    const merged = await this.http.put(path, this.mapper.toDto(progress), progressSchema);
    return this.mapper.fromDto(gameId, merged);
  }
}
