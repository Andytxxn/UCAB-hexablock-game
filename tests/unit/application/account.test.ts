import { AccountTestAPI } from '@tests/support/api/account-test-api';

const ANA = { username: 'ana', email: 'ana@example.com', password: 'hexa-1234' } as const;

describe('Account: registering and signing in (SPEC §10)', () => {
  it('should_sign_the_player_in_when_the_account_is_created', async () => {
    // Arrange
    const account = new AccountTestAPI();

    // Act
    await account.whenThePlayerRegisters(ANA);

    // Assert
    account.thenThePlayerIsSignedInAs('ana');
  });

  it('should_leave_the_player_signed_out_when_the_email_is_already_registered', async () => {
    // Arrange
    const account = new AccountTestAPI().givenAnAccountOf(ANA);

    // Act
    await account.whenThePlayerRegisters({ ...ANA, username: 'another_ana' });

    // Assert
    account.thenTheAccountIsRefusedAsAlreadyRegistered().thenThePlayerIsSignedOut();
  });

  it('should_sign_the_player_in_when_the_credentials_are_right', async () => {
    // Arrange
    const account = new AccountTestAPI().givenAnAccountOf(ANA);

    // Act
    await account.whenThePlayerSignsIn('ana@example.com', 'hexa-1234');

    // Assert
    account.thenThePlayerIsSignedInAs('ana');
  });

  it('should_leave_the_player_signed_out_when_the_credentials_are_rejected', async () => {
    // Arrange
    const account = new AccountTestAPI().givenAnAccountOf(ANA);

    // Act
    await account.whenThePlayerSignsIn('ana@example.com', 'a-wrong-password');

    // Assert
    account.thenTheCredentialsAreRejected().thenThePlayerIsSignedOut();
  });
});
