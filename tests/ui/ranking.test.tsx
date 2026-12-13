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

  it('should_offer_the_whole_game_and_each_level_when_the_game_has_levels', async () => {
    // Arrange
    const ranking = new RankingTestAPI().givenTheGameHasLevels('hexa-fit', 3);

    // Act
    await ranking.whenThePlayerChoosesTheTab('Fit');

    // Assert
    ranking
      .thenTheLevelsOfferedAre('Overall', 'Level 1', 'Level 2', 'Level 3')
      .thenTheChosenLevelIs('Overall');
  });

  it('should_show_the_ranking_of_the_level_when_its_chip_is_pressed', async () => {
    // Arrange
    const ranking = new RankingTestAPI()
      .givenTheGameHasLevels('hexa-fit', 3)
      .givenTheRankingOf('hexa-fit', 'ana', 'luis')
      .givenTheRankingOfTheLevel('hexa-fit', 2, 'eva');

    // Act
    await ranking.whenThePlayerChoosesTheLevels('Fit', 'Level 2');

    // Assert
    ranking.thenTheChosenLevelIs('Level 2').thenThePodiumShows('1 eva 100');
  });

  it('should_show_the_ranking_of_the_game_again_when_overall_is_pressed', async () => {
    // Arrange
    const ranking = new RankingTestAPI()
      .givenTheGameHasLevels('hexa-fit', 3)
      .givenTheRankingOf('hexa-fit', 'ana', 'luis')
      .givenTheRankingOfTheLevel('hexa-fit', 2, 'eva');

    // Act
    await ranking.whenThePlayerChoosesTheLevels('Fit', 'Level 2', 'Overall');

    // Assert
    ranking.thenTheChosenLevelIs('Overall').thenThePodiumShows('1 ana 200', '2 luis 100');
  });

  it('should_return_to_overall_when_the_player_changes_game', async () => {
    // Arrange
    const ranking = new RankingTestAPI()
      .givenTheGameHasLevels('hexa-fit', 3)
      .givenTheGameHasLevels('hexa-sort', 2)
      .givenTheRankingOf('hexa-sort', 'leo')
      .givenTheRankingOfTheLevel('hexa-sort', 2, 'mia');

    // Act
    await ranking.whenThePlayerChangesGameAfterALevel('Fit', 'Level 2', 'Sort');

    // Assert
    ranking.thenTheChosenLevelIs('Overall').thenThePodiumShows('1 leo 100');
  });

  it.each(['Lines', 'Merge'])(
    'should_not_offer_levels_in_%s_when_the_game_has_none',
    async (tab) => {
      // Arrange
      const ranking = new RankingTestAPI().givenTheGameHasLevels('hexa-fit', 3);

      // Act
      await ranking.whenThePlayerChoosesTheTab(tab);

      // Assert
      ranking.thenNoLevelIsOffered();
    },
  );

  it('should_say_nobody_is_ranked_when_the_level_has_no_players', async () => {
    // Arrange
    const ranking = new RankingTestAPI()
      .givenTheGameHasLevels('hexa-fit', 3)
      .givenTheRankingOf('hexa-fit', 'ana');

    // Act
    await ranking.whenThePlayerChoosesTheLevels('Fit', 'Level 3');

    // Assert
    ranking.thenThePlayerReads('Nobody is on this ranking yet. Be the first!');
  });

  it('should_keep_the_ranking_of_the_chosen_level_when_an_earlier_answer_arrives_late', async () => {
    // Arrange
    const ranking = new RankingTestAPI()
      .givenTheGameHasLevels('hexa-fit', 3)
      .givenTheRankingOf('hexa-fit', 'ana', 'luis')
      .givenTheRankingOfTheLevel('hexa-fit', 1, 'eva')
      .givenTheRankingArrivesLate('hexa-fit');

    // Act
    await ranking.whenThePlayerChoosesTheLevels('Fit', 'Level 1');

    // Assert
    ranking.thenThePodiumShows('1 eva 100');
  });

  it('should_show_the_ranking_of_the_level_when_the_player_retries_after_a_network_error', async () => {
    // Arrange
    const ranking = new RankingTestAPI()
      .givenTheGameHasLevels('hexa-fit', 3)
      .givenTheRankingOf('hexa-fit', 'ana', 'luis')
      .givenTheRankingOfTheLevel('hexa-fit', 2, 'eva')
      .givenTheNetworkFailsOnceOnTheLevel('hexa-fit', 2);

    // Act
    await ranking.whenThePlayerRetriesOnTheLevel('Fit', 'Level 2');

    // Assert
    ranking.thenTheChosenLevelIs('Level 2').thenThePodiumShows('1 eva 100');
  });

  it('should_still_show_the_ranking_of_the_game_when_its_levels_cannot_be_loaded', async () => {
    // Arrange
    const ranking = new RankingTestAPI()
      .givenTheLevelsCannotBeLoaded('hexa-fit')
      .givenTheRankingOf('hexa-fit', 'ana');

    // Act
    await ranking.whenThePlayerChoosesTheTab('Fit');

    // Assert
    ranking.thenTheLevelsOfferedAre('Overall').thenThePodiumShows('1 ana 100');
  });

  it('should_name_the_levels_in_spanish_when_the_app_is_in_spanish', async () => {
    // Arrange
    const ranking = new RankingTestAPI()
      .givenTheAppIsInSpanish()
      .givenTheGameHasLevels('hexa-fit', 2);

    // Act
    await ranking.whenThePlayerChoosesTheTab('Fit');

    // Assert
    ranking.thenTheLevelsOfferedAre('General', 'Nivel 1', 'Nivel 2');
  });
});
