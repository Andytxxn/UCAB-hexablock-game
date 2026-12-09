import { GameId } from '@/domain/shared/game-id';

import { ILevelSource } from './level-source';

/**
 * Decorator over a level source: reads each game's documents once per session and keeps them in memory, so the
 * level screen and the match it opens do not download the levels twice. Reads that overlap share one request; a
 * failed read is forgotten, so the next one tries the source again.
 */
export class CachedLevelSource implements ILevelSource {
  private readonly byGame = new Map<GameId, Promise<readonly unknown[]>>();

  constructor(private readonly source: ILevelSource) {}

  documents(gameId: GameId): Promise<readonly unknown[]> {
    const cached = this.byGame.get(gameId);
    if (cached) return cached;
    const reading = this.source.documents(gameId);
    this.byGame.set(gameId, reading);
    reading.catch(() => this.byGame.delete(gameId));
    return reading;
  }
}
