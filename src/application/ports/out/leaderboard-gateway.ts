import { GameId } from '@/domain/shared/game-id';

export interface LeaderboardEntry {
  readonly rank: number;
  readonly username: string;
  readonly score: number;
}

export interface LeaderboardQuery {
  /** Ranking of one level; omitted for the game-wide ranking. */
  readonly level?: number;
  readonly limit: number;
}

export interface ILeaderboardGateway {
  getTop(gameId: GameId, query: LeaderboardQuery): Promise<readonly LeaderboardEntry[]>;
}
