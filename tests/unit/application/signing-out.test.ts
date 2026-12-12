import { SigningOutTestAPI } from '@tests/support/api/signing-out-test-api';

describe('Signing out: the next account starts without the progress of this one (SPEC §10)', () => {
  it('should_leave_every_game_without_progress_and_sign_the_player_out_when_signing_out', async () => {
    // Arrange
    const signingOut = new SigningOutTestAPI()
      .givenThePlayerIsSignedIn()
      .givenTwoGamesWithAStoredHighScoreOf(50);

    // Act
    await signingOut.whenThePlayerSignsOut();

    // Assert
    signingOut.thenNoGameKeepsAHighScore().thenThePlayerIsSignedOut();
  });

  it('should_keep_the_player_signed_in_when_the_progress_cannot_be_emptied', async () => {
    // Arrange
    const signingOut = new SigningOutTestAPI()
      .givenThePlayerIsSignedIn()
      .givenTheDeviceCannotStoreProgress();

    // Act
    await signingOut.whenThePlayerSignsOut();

    // Assert
    signingOut.thenTheSignOutFails().thenThePlayerIsSignedInAs('ana');
  });
});
