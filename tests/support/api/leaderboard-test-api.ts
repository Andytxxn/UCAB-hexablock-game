import { LeaderboardEntry } from '@/application/ports/out/leaderboard-gateway';
import { GetLeaderboardUseCase } from '@/application/use-cases/get-leaderboard';
import {
  FakeLeaderboardGateway,
  SeededRanking,
} from '@tests/support/doubles/fake-leaderboard-gateway';

const GAME = 'fake-game';

/**
 * Testing API of the leaderboard (SPEC §10): the ranking of a game or of one of its levels, served by a
 * fake backend. A ranking is given as the usernames from first to last.
 */
export class LeaderboardTestAPI {
  private readonly rankings: SeededRanking[] = [];
  private entries: readonly LeaderboardEntry[] = [];

  givenTheRankingOfTheGameIs(...usernames: string[]): this {
    this.rankings.push({ gameId: GAME, entries: ranked(usernames) });
    return this;
  }

  givenTheRankingOfLevelIs(level: number, ...usernames: string[]): this {
    this.rankings.push({ gameId: GAME, level, entries: ranked(usernames) });
    return this;
  }

  async whenTheLeaderboardOfTheGameIsAsked(limit = 10): Promise<this> {
    return this.ask({ limit });
  }

  async whenTheLeaderboardOfLevelIsAsked(level: number, limit = 10): Promise<this> {
    return this.ask({ level, limit });
  }

  /** The usernames of the entries returned, from first to last. */
  thenThePlayersRankedAre(...usernames: string[]): this {
    expect(this.entries.map((entry) => entry.username)).toEqual(usernames);
    return this;
  }

  private async ask(query: { level?: number; limit: number }): Promise<this> {
    this.entries = await new GetLeaderboardUseCase(
      new FakeLeaderboardGateway(this.rankings),
    ).execute({ gameId: GAME, ...query });
    return this;
  }
}

/** The entries of a ranking: the first has rank 1 and the highest score. */
const ranked = (usernames: readonly string[]): LeaderboardEntry[] =>
  usernames.map((username, i) => ({
    rank: i + 1,
    username,
    score: (usernames.length - i) * 100,
  }));
