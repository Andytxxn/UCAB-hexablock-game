import { LevelNumber } from '@/domain/levels/level-number';
import { GameId } from '@/domain/shared/game-id';

import { FakeLeaderboardGateway } from '../../../tests/fakes/fake-leaderboard-gateway';
import { GetLeaderboardUseCase } from './get-leaderboard';

const MERGE = GameId.of('hexa-merge');

const gateway = new FakeLeaderboardGateway([
  {
    gameId: MERGE,
    entries: [
      { rank: 1, username: 'ana', score: 9000 },
      { rank: 2, username: 'luis', score: 7000 },
    ],
  },
  {
    gameId: MERGE,
    level: LevelNumber.of(3),
    entries: [
      { rank: 1, username: 'luis', score: 1500 },
      { rank: 2, username: 'ana', score: 1200 },
      { rank: 3, username: 'eva', score: 900 },
    ],
  },
]);

describe('GetLeaderboardUseCase', () => {
  it('should_return_game_ranking_when_level_is_omitted', async () => {
    // Arrange
    const useCase = new GetLeaderboardUseCase(gateway);

    // Act
    const entries = await useCase.execute({ gameId: MERGE, limit: 10 });

    // Assert
    expect(entries.map((e) => e.username)).toEqual(['ana', 'luis']);
  });

  it('should_return_level_ranking_up_to_limit_when_level_is_given', async () => {
    // Arrange
    const useCase = new GetLeaderboardUseCase(gateway);

    // Act
    const entries = await useCase.execute({ gameId: MERGE, level: LevelNumber.of(3), limit: 2 });

    // Assert
    expect(entries).toEqual([
      { rank: 1, username: 'luis', score: 1500 },
      { rank: 2, username: 'ana', score: 1200 },
    ]);
  });
});
