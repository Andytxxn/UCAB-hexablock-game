import { GameId } from '@/domain/shared/game-id';
import { ILevelSource } from '@/infrastructure/levels/level-source';

import { levelsSchema } from './api-schemas';
import { HttpClient } from './http-client';

/**
 * The level definitions of UCAB-hexablock-api (one generic schema, with a section per gameId), so levels can be
 * added without updating the app (FUN-05, SPEC §10). Each level becomes the document a bundled level file holds,
 * `{ id, number, difficulty, ...data }`, so the decoders read both sources alike. The common fields go last: a
 * game section that repeats one of them cannot replace it.
 */
export class HttpLevelSource implements ILevelSource {
  constructor(private readonly http: HttpClient) {}

  async documents(gameId: GameId): Promise<readonly unknown[]> {
    const levels = await this.http.get(`/games/${encodeURIComponent(gameId)}/levels`, levelsSchema);
    return levels.map(({ id, number, difficulty, data }) => ({ ...data, id, number, difficulty }));
  }
}
