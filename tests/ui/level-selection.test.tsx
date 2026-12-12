import { AppTestAPI } from '@tests/support/api/app-test-api';

describe('Level selection screen (FUN-02, TST-10)', () => {
  it('should_show_the_stars_earned_and_the_best_score_when_a_level_is_completed', async () => {
    // Arrange
    const app = new AppTestAPI().givenTheFirstLevelWasCompletedWith(2, 3724);

    // Act
    await app.whenTheLevelsAreListed();

    // Assert
    app.thenTheScreenDescribes('Stars: 2').thenThePlayerReads('Best: 3724');
  });
});
