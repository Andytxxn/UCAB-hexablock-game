import { AppTestAPI } from '@tests/support/api/app-test-api';

describe('Opening the app (FUN-01, TST-11)', () => {
  it('should_show_the_welcome_when_the_app_opens_without_a_session', async () => {
    // Arrange
    const app = new AppTestAPI();

    // Act
    await app.whenTheAppOpens();

    // Assert
    app.thenThePlayerIsOnTheWelcome();
  });

  it('should_show_the_games_when_the_player_plays_as_guest', async () => {
    // Arrange
    const app = new AppTestAPI();

    // Act
    await app.whenThePlayerPlaysAsGuest();

    // Assert
    app.thenThePlayerSeesTheGames('Hexa Lines', 'Hexa Fit', 'Hexa Sort', 'Hexa Merge');
  });

  it('should_return_to_the_welcome_when_the_player_signs_out', async () => {
    // Arrange
    const app = new AppTestAPI().givenThePlayerIsSignedIn();

    // Act
    await app.whenThePlayerSignsOut();

    // Assert
    app.thenThePlayerIsOnTheWelcome();
  });
});
