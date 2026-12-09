import { GameId } from '@/domain/shared/game-id';
import { ILevelSource } from '@/infrastructure/levels/level-source';

/**
 * A level source for the source decorators: gives the scripted documents of each game, or rejects with the
 * scripted error, and counts how many times it was read.
 */
export class FakeLevelSource implements ILevelSource {
  reads = 0;
  private failure: Error | undefined;

  constructor(private readonly byGame: Readonly<Record<GameId, readonly unknown[]>> = {}) {}

  /** Every read rejects with this error from now on. */
  failWith(error: Error): this {
    this.failure = error;
    return this;
  }

  async documents(gameId: GameId): Promise<readonly unknown[]> {
    this.reads += 1;
    if (this.failure) throw this.failure;
    return this.byGame[gameId] ?? [];
  }
}
