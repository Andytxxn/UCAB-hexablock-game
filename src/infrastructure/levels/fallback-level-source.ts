import { GameId } from '@/domain/shared/game-id';

import { ILevelSource } from './level-source';

/**
 * Decorator over a level source: when the primary fails (no network, a server error, a body off the contract) or
 * has no levels for the game, the fallback's documents are given instead, so the level games still open offline.
 * It sees documents, not levels: a document the decoder later rejects does not reach the fallback, and the
 * repository rejects the whole list as it does for a broken bundled file.
 */
export class FallbackLevelSource implements ILevelSource {
  constructor(
    private readonly primary: ILevelSource,
    private readonly fallback: ILevelSource,
  ) {}

  async documents(gameId: GameId): Promise<readonly unknown[]> {
    try {
      const documents = await this.primary.documents(gameId);
      if (documents.length > 0) return documents;
    } catch {
      // Any failure of the primary means the same here: read the fallback.
    }
    return this.fallback.documents(gameId);
  }
}
