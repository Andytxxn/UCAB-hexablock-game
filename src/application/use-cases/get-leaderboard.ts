import { IUseCase } from '@/application/ports/in/use-case';
import { ILeaderboardGateway, LeaderboardEntry } from '@/application/ports/out/leaderboard-gateway';
import { LevelNumber } from '@/domain/levels/level-number';
import { GameId } from '@/domain/shared/game-id';

export interface GetLeaderboardInput {
  readonly gameId: GameId;
  /** Ranking of one level; omitted for the game-wide ranking. */
  readonly level?: LevelNumber;
  readonly limit: number;
}

/** Top players of any game. Requiring a signed-in user is the AuthorizationDecorator's job. */
export class GetLeaderboardUseCase implements IUseCase<
  GetLeaderboardInput,
  readonly LeaderboardEntry[]
> {
  constructor(private readonly leaderboard: ILeaderboardGateway) {}

  execute({ gameId, level, limit }: GetLeaderboardInput): Promise<readonly LeaderboardEntry[]> {
    return this.leaderboard.getTop(gameId, { level, limit });
  }
}
