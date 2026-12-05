import {
  ILeaderboardGateway,
  LeaderboardEntry,
  LeaderboardQuery,
} from '@/application/ports/out/leaderboard-gateway';
import { GameId } from '@/domain/shared/game-id';
import { leaderboardSchema } from './api-schemas';
import { HttpClient } from './http-client';

/** The leaderboards of UCAB-hexablock-api: one endpoint for every game, per game or per level. */
export class HttpLeaderboardGateway implements ILeaderboardGateway {
  constructor(private readonly http: HttpClient) {}

  getTop(gameId: GameId, { level, limit }: LeaderboardQuery): Promise<readonly LeaderboardEntry[]> {
    return this.http.get(`/games/${encodeURIComponent(gameId)}/leaderboard`, leaderboardSchema, {
      level,
      limit,
    });
  }
}
