import { RankingTestAPI } from '@tests/support/api/ranking-test-api';

describe('Ranking screen (SPEC §10, TST-10)', () => {
  it('should_show_the_podium_and_the_list_when_the_game_has_a_ranking', async () => {
    // Arrange
    const ranking = new RankingTestAPI().givenTheRankingOf(
      'hexa-lines',
      'ana',
      'luis',
      'eva',
      'leo',
      'mia',
    );

    // Act
    await ranking.whenTheRankingOpens();

    // Assert
    ranking
      .thenThePodiumShows('1 ana 500', '2 luis 400', '3 eva 300')
      .thenTheListShows('4 leo 200', '5 mia 100');
  });

  it('should_show_only_the_players_there_are_when_fewer_than_three_are_ranked', async () => {
    // Arrange
    const ranking = new RankingTestAPI().givenTheRankingOf('hexa-lines', 'ana', 'luis');

    // Act
    await ranking.whenTheRankingOpens();

    // Assert
    ranking.thenThePodiumShows('1 ana 200', '2 luis 100').thenThereIsNoList();
  });

  it('should_stop_at_the_twentieth_player_when_more_are_ranked', async () => {
    // Arrange
    const ranking = new RankingTestAPI().givenTheRankingHasPlayers('hexa-lines', 25);

    // Act
    await ranking.whenTheRankingOpens();

    // Assert
    ranking.thenTheLastPlayerListedIs('20 player_20 600');
  });
});
