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

  it('should_ask_for_a_longer_password_without_calling_the_backend_when_it_has_fewer_than_8_characters', async () => {
    // Arrange
    const app = new AppTestAPI();

    // Act
    await app.whenThePlayerRegistersWithThePassword('hexa-12');

    // Assert
    app
      .thenThePlayerReads('The password needs at least 8 characters')
      .thenTheBackendReceivedNothing();
  });

  it('should_say_the_passwords_differ_without_calling_the_backend_when_the_second_one_is_not_the_first', async () => {
    // Arrange
    const app = new AppTestAPI();

    // Act
    await app.whenThePlayerRegistersWithThePassword('hexa-1234', 'hexa-1243');

    // Assert
    app.thenThePlayerReads('The two passwords do not match').thenTheBackendReceivedNothing();
  });

  it('should_create_the_account_when_the_password_is_typed_twice_the_same', async () => {
    // Arrange
    const app = new AppTestAPI();

    // Act
    await app.whenThePlayerRegistersWithThePassword('hexa-1234');

    // Assert
    app.thenTheBackendReceivedOnly('ana@example.com');
  });
});
