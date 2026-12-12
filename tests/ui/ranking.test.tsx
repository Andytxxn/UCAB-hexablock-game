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

  it('should_show_the_ranking_of_the_other_game_when_its_tab_is_pressed', async () => {
    // Arrange
    const ranking = new RankingTestAPI()
      .givenTheRankingOf('hexa-lines', 'ana', 'luis')
      .givenTheRankingOf('hexa-sort', 'eva');

    // Act
    await ranking.whenThePlayerChoosesTheTab('Sort');

    // Assert
    ranking.thenTheChosenTabIs('Sort').thenThePodiumShows('1 eva 100');
  });

  it('should_keep_the_ranking_of_the_chosen_game_when_an_earlier_answer_arrives_late', async () => {
    // Arrange
    const ranking = new RankingTestAPI()
      .givenTheRankingOf('hexa-lines', 'ana', 'luis')
      .givenTheRankingOf('hexa-merge', 'eva')
      .givenTheRankingArrivesLate('hexa-lines');

    // Act
    await ranking.whenThePlayerChoosesTheTab('Merge');

    // Assert
    ranking.thenThePodiumShows('1 eva 100');
  });

  it('should_explain_the_wait_when_the_ranking_is_loading', async () => {
    // Arrange
    const ranking = new RankingTestAPI().givenTheRankingArrivesLate('hexa-lines');

    // Act
    await ranking.whenTheRankingOpens();

    // Assert
    ranking.thenThePlayerReads(
      'Loading the ranking… If the server was asleep, it can take up to a minute to wake up.',
    );
  });

  it('should_say_nobody_is_ranked_when_the_ranking_is_empty', async () => {
    // Arrange
    const ranking = new RankingTestAPI().givenTheRankingOf('hexa-lines');

    // Act
    await ranking.whenTheRankingOpens();

    // Assert
    ranking.thenThePlayerReads('Nobody is on this ranking yet. Be the first!');
  });

  it('should_open_the_account_when_a_player_without_a_session_asks_to_sign_in', async () => {
    // Arrange
    const ranking = new RankingTestAPI().givenThePlayerHasNoSession();

    // Act
    await ranking.whenThePlayerAsksToSignIn();

    // Assert
    ranking.thenThePlayerIsOnTheAccount();
  });

  it('should_ask_to_sign_in_when_the_session_has_expired', async () => {
    // Arrange
    const ranking = new RankingTestAPI().givenTheSessionHasExpired();

    // Act
    await ranking.whenTheRankingOpens();

    // Assert
    ranking.thenThePlayerReads('Sign in to see the ranking');
  });

  it('should_say_there_is_no_connection_when_the_network_fails', async () => {
    // Arrange
    const ranking = new RankingTestAPI().givenTheNetworkFailsOnce();

    // Act
    await ranking.whenTheRankingOpens();

    // Assert
    ranking.thenThePlayerReads('The ranking could not be reached. Check your connection.');
  });

  it('should_show_the_ranking_when_the_player_retries_after_a_network_error', async () => {
    // Arrange
    const ranking = new RankingTestAPI()
      .givenTheRankingOf('hexa-lines', 'ana')
      .givenTheNetworkFailsOnce();

    // Act
    await ranking.whenThePlayerRetries();

    // Assert
    ranking.thenThePodiumShows('1 ana 100');
  });

  it('should_show_the_texts_in_spanish_when_the_app_is_in_spanish', async () => {
    // Arrange
    const ranking = new RankingTestAPI().givenTheAppIsInSpanish().givenTheRankingOf('hexa-lines');

    // Act
    await ranking.whenTheRankingOpens();

    // Assert
    ranking.thenThePlayerReads('Todavía no hay nadie en este ranking. ¡Sé el primero!');
  });

  it('should_open_the_ranking_when_its_button_is_pressed_on_home', async () => {
    // Arrange
    const ranking = new RankingTestAPI().givenTheRankingOf('hexa-lines', 'ana');

    // Act
    await ranking.whenThePlayerOpensTheRankingFromHome();

    // Assert
    ranking.thenTheChosenTabIs('Lines').thenThePodiumShows('1 ana 100');
  });
});
