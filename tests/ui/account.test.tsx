import { AppTestAPI } from '@tests/support/api/app-test-api';

describe('Account screen (SPEC §10, TST-10)', () => {
  it('should_ask_for_the_email_without_calling_the_backend_when_a_username_is_typed_instead', async () => {
    // Arrange: a first try with an email, which does reach the backend and is refused
    const app = new AppTestAPI().givenThePlayerTriedToSignInWith('ana@example.com');

    // Act
    await app.whenThePlayerSignsInWith('ana');

    // Assert
    app
      .thenThePlayerReads('Enter your email, not your username')
      .thenTheBackendReceivedOnly('ana@example.com');
  });
});
