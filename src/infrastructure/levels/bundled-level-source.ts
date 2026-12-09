import { GameId } from '@/domain/shared/game-id';

import { ILevelSource } from './level-source';

/** Level documents bundled with the app, by game: the JSON files Metro parses at build time (`bundled-levels.ts`). */
export class BundledLevelSource implements ILevelSource {
  constructor(private readonly byGame: ReadonlyMap<GameId, readonly unknown[]>) {}

  async documents(gameId: GameId): Promise<readonly unknown[]> {
    return this.byGame.get(gameId) ?? [];
  }
}
