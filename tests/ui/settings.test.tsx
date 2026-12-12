import { AppTestAPI } from '@tests/support/api/app-test-api';

describe('Settings (FUN-01, TST-10)', () => {
  it('should_empty_the_progress_on_the_device_and_show_the_welcome_when_the_player_signs_out', async () => {
    // Arrange
    const app = new AppTestAPI().givenThePlayerIsSignedIn().givenAStoredHighScoreOf(50);

    // Act
    await app.whenThePlayerSignsOut();

    // Assert
    app.thenThePlayerIsOnTheWelcome().thenTheDeviceKeepsNoHighScore();
  });
});
