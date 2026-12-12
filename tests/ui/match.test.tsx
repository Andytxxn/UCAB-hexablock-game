import { AppTestAPI } from '@tests/support/api/app-test-api';

describe('Match screen (TST-10, FUN-04, FUN-09)', () => {
  it('should_save_the_unfinished_match_when_the_match_screen_closes', async () => {
    // Arrange
    const app = new AppTestAPI();

    // Act
    await app.whenThePlayerClosesTheMatchScreen();

    // Assert
    app.thenTheUnfinishedMatchWasSavedOnce();
  });
});
