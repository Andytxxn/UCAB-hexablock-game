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

  seed(gameId: GameId, entries: readonly LeaderboardEntry[]): void {
    this.rankings.set(gameId, entries);
  }

  async execute({
    gameId,
    level,
    limit,
  }: GetLeaderboardInput): Promise<readonly LeaderboardEntry[]> {
    // Only game-wide rankings are seeded: a level has none.
    return level === undefined ? (this.rankings.get(gameId) ?? []).slice(0, limit) : [];
  }
}
