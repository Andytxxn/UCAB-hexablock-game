import {
  ILeaderboardGateway,
  LeaderboardEntry,
  LeaderboardQuery,
} from '@/application/ports/out/leaderboard-gateway';
import { LevelNumber } from '@/domain/levels/level-number';
import { GameId } from '@/domain/shared/game-id';

export interface SeededRanking {
  readonly gameId: GameId;
  /** Omitted for the game-wide ranking. */
  readonly level?: LevelNumber;
  readonly entries: readonly LeaderboardEntry[];
}

/** Serves seeded rankings, already sorted by rank, cut to the query's limit. */
export class FakeLeaderboardGateway implements ILeaderboardGateway {
  constructor(private readonly rankings: readonly SeededRanking[]) {}

  async getTop(gameId: GameId, query: LeaderboardQuery): Promise<readonly LeaderboardEntry[]> {
    const ranking = this.rankings.find(
      (r) => r.gameId.equals(gameId) && r.level?.value === query.level?.value,
    );
    return (ranking?.entries ?? []).slice(0, query.limit);
  }
}
