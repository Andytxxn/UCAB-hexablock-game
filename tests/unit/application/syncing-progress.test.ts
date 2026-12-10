import { StoredProgressTestAPI } from '@tests/support/api/stored-progress-test-api';

describe('Syncing progress: the device and the backend end with the same progress (SPEC §10)', () => {
  it('should_send_the_progress_of_the_device_to_the_backend_when_syncing', async () => {
    // Arrange
    const progress = new StoredProgressTestAPI().givenAStoredHighScoreOf(50);

    // Act
    await progress.whenTheProgressIsSynced();

    // Assert
    progress.thenTheBackendReceivedAHighScoreOf(50);
  });

  it('should_keep_on_the_device_the_progress_the_backend_answers_when_syncing', async () => {
    // Arrange
    const progress = new StoredProgressTestAPI()
      .givenAStoredHighScoreOf(50)
      .givenTheBackendAnswersAHighScoreOf(80);

    // Act
    await progress.whenTheProgressIsSynced();

    // Assert
    progress.thenTheStoredHighScoreIs(80);
  });

  it('should_keep_the_progress_of_the_device_unchanged_when_the_backend_is_unavailable', async () => {
    // Arrange
    const progress = new StoredProgressTestAPI()
      .givenAStoredHighScoreOf(50)
      .givenTheBackendIsUnavailable();

    // Act
    await progress.whenTheProgressIsSynced();

    // Assert
    progress.thenTheSyncFails().thenTheStoredHighScoreIs(50);
  });
});
