import { AspectsTestAPI } from '@tests/support/api/aspects-test-api';

describe('Aspects over the use cases: authorization, logging, sync after a save (AOP-01 to AOP-03)', () => {
  it('should_run_the_use_case_when_the_player_is_signed_in', async () => {
    // Arrange
    const aspect = new AspectsTestAPI().givenThePlayerIsSignedIn();

    // Act
    await aspect.whenTheProtectedUseCaseRuns();

    // Assert
    aspect.thenTheUseCaseRan().thenTheCallerGetsTheAnswerOfTheUseCase();
  });

  it('should_refuse_without_running_the_use_case_when_the_player_is_not_signed_in', async () => {
    // Arrange
    const aspect = new AspectsTestAPI();

    // Act
    await aspect.whenTheProtectedUseCaseRuns();

    // Assert
    aspect.thenTheCallerIsRefusedForNotBeingSignedIn().thenTheUseCaseDidNotRun();
  });

  it('should_log_the_use_case_and_how_long_it_took_when_it_succeeds', async () => {
    // Arrange
    const aspect = new AspectsTestAPI().givenTheUseCaseTakesMilliseconds(250);

    // Act
    await aspect.whenTheLoggedUseCaseRuns();

    // Assert
    aspect.thenTheLogSaysTheUseCaseSucceededIn(250).thenTheCallerGetsTheAnswerOfTheUseCase();
  });

  it('should_log_the_failure_and_let_the_error_through_when_the_use_case_fails', async () => {
    // Arrange
    const aspect = new AspectsTestAPI()
      .givenTheUseCaseFails()
      .givenTheUseCaseTakesMilliseconds(250);

    // Act
    await aspect.whenTheLoggedUseCaseRuns();

    // Assert
    aspect.thenTheLogSaysTheUseCaseFailedIn(250).thenTheErrorOfTheUseCaseReachesTheCaller();
  });

  it('should_never_log_the_password_or_the_token_when_the_player_signs_in', async () => {
    // Arrange
    const aspect = new AspectsTestAPI();

    // Act
    await aspect.whenThePlayerSignsInThroughTheLoggedUseCase();

    // Assert
    aspect.thenTheLogHoldsNeitherThePasswordNorTheToken();
  });

  it('should_sync_the_game_in_the_background_when_a_signed_in_player_saves_a_match', async () => {
    // Arrange
    const aspect = new AspectsTestAPI().givenThePlayerIsSignedIn();

    // Act
    await aspect.whenTheSavingUseCaseRuns();

    // Assert
    aspect.thenTheGameIsSynced().thenTheCallerGetsTheAnswerOfTheUseCase();
  });

  it('should_not_sync_when_the_player_who_saves_a_match_is_not_signed_in', async () => {
    // Arrange
    const aspect = new AspectsTestAPI();

    // Act
    await aspect.whenTheSavingUseCaseRuns();

    // Assert
    aspect.thenNothingIsSynced().thenTheCallerGetsTheAnswerOfTheUseCase();
  });

  it('should_keep_the_saved_result_when_the_background_sync_fails', async () => {
    // Arrange
    const aspect = new AspectsTestAPI().givenThePlayerIsSignedIn().givenTheBackendCannotBeReached();

    // Act
    await aspect.whenTheSavingUseCaseRuns();

    // Assert
    aspect.thenTheGameIsSynced().thenTheCallerGetsTheAnswerOfTheUseCase();
  });
});
