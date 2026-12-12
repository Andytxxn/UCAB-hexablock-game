import { IUseCase } from '@/application/ports/in/use-case';
import { LeaderboardEntry } from '@/application/ports/out/leaderboard-gateway';
import { GetLeaderboardInput } from '@/application/use-cases/get-leaderboard';
import { GameId } from '@/domain/shared/game-id';

/** Stands for the app's GetLeaderboard: the game-wide rankings it is given, cut to the limit asked for. */
export class FakeGetLeaderboard implements IUseCase<
  GetLeaderboardInput,
  readonly LeaderboardEntry[]
> {
  private readonly rankings = new Map<GameId, readonly LeaderboardEntry[]>();
  private readonly held = new Map<GameId, Promise<void>>();
  private failure: Error | null = null;

  seed(gameId: GameId, entries: readonly LeaderboardEntry[]): void {
    this.rankings.set(gameId, entries);
  }

  /** The next call rejects with this error; the ones after it answer. */
  failOnce(error: Error): void {
    this.failure = error;
  }

  /** The answers of this game wait until the function returned is called. */
  hold(gameId: GameId): () => void {
    let release = () => {};
    this.held.set(gameId, new Promise((resolve) => (release = resolve)));
    return release;
  }

  async execute({
    gameId,
    level,
    limit,
  }: GetLeaderboardInput): Promise<readonly LeaderboardEntry[]> {
    await this.held.get(gameId);
    if (this.failure !== null) {
      const error = this.failure;
      this.failure = null;
      throw error;
    }
    // Only game-wide rankings are seeded: a level has none.
    return level === undefined ? (this.rankings.get(gameId) ?? []).slice(0, limit) : [];
  }
}
