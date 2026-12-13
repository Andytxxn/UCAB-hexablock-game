import { IUseCase } from '@/application/ports/in/use-case';
import { LeaderboardEntry } from '@/application/ports/out/leaderboard-gateway';
import { GetLeaderboardInput } from '@/application/use-cases/get-leaderboard';
import { GameId } from '@/domain/game-id';

/** One ranking: a game's, or one of its levels'. */
const key = (gameId: GameId, level?: number): string => `${gameId}/${level ?? 'game'}`;

/** Stands for the app's GetLeaderboard: the rankings it is given, of a game or a level, cut to the limit asked for. */
export class FakeGetLeaderboard implements IUseCase<
  GetLeaderboardInput,
  readonly LeaderboardEntry[]
> {
  private readonly rankings = new Map<string, readonly LeaderboardEntry[]>();
  private readonly held = new Map<string, Promise<void>>();
  private readonly failures = new Map<string, Error>();
  private failure: Error | null = null;

  seed(gameId: GameId, entries: readonly LeaderboardEntry[], level?: number): void {
    this.rankings.set(key(gameId, level), entries);
  }

  /** The next call rejects with this error; the ones after it answer. */
  failOnce(error: Error): void {
    this.failure = error;
  }

  /** The next call for this level rejects with this error; the ones after it answer. */
  failOnceOnLevel(gameId: GameId, level: number, error: Error): void {
    this.failures.set(key(gameId, level), error);
  }

  /** The game-wide answers of this game wait until the function returned is called. */
  hold(gameId: GameId): () => void {
    let release = () => {};
    this.held.set(key(gameId), new Promise((resolve) => (release = resolve)));
    return release;
  }

  async execute({
    gameId,
    level,
    limit,
  }: GetLeaderboardInput): Promise<readonly LeaderboardEntry[]> {
    const ranking = key(gameId, level);
    await this.held.get(ranking);
    if (this.failure !== null) {
      const error = this.failure;
      this.failure = null;
      throw error;
    }
    const failure = this.failures.get(ranking);
    if (failure !== undefined) {
      this.failures.delete(ranking);
      throw failure;
    }
    return (this.rankings.get(ranking) ?? []).slice(0, limit);
  }
}
