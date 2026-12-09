import { LeaderboardTestAPI } from '@tests/support/api/leaderboard-test-api';

describe('Leaderboard: the ranking of a game or of a level (SPEC §10)', () => {
  it('should_return_the_ranking_of_the_game_when_no_level_is_given', async () => {
    // Arrange
    const leaderboard = new LeaderboardTestAPI()
      .givenTheRankingOfTheGameIs('ana', 'luis')
      .givenTheRankingOfLevelIs(2, 'eva');

    // Act
    await leaderboard.whenTheLeaderboardOfTheGameIsAsked();

    // Assert
    leaderboard.thenThePlayersRankedAre('ana', 'luis');
  });

  it('should_return_the_ranking_of_the_level_when_a_level_is_given', async () => {
    // Arrange
    const leaderboard = new LeaderboardTestAPI()
      .givenTheRankingOfTheGameIs('ana', 'luis')
      .givenTheRankingOfLevelIs(2, 'eva');

    // Act
    await leaderboard.whenTheLeaderboardOfLevelIsAsked(2);

    // Assert
    leaderboard.thenThePlayersRankedAre('eva');
  });

  it('should_return_no_more_entries_than_the_limit_when_a_limit_is_given', async () => {
    // Arrange
    const leaderboard = new LeaderboardTestAPI().givenTheRankingOfTheGameIs('ana', 'luis', 'eva');

    // Act
    await leaderboard.whenTheLeaderboardOfTheGameIsAsked(2);

    // Assert
    leaderboard.thenThePlayersRankedAre('ana', 'luis');
  });
});
