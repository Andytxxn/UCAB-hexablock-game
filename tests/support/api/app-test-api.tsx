import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';

import { LoginUseCase } from '@/application/use-cases/login';
import { RegisterUseCase } from '@/application/use-cases/register';
import { initI18n } from '@/presentation/i18n/i18n';
import { Language } from '@/presentation/i18n/language';
import { AccountScreen } from '@/presentation/screens/account-screen';
import { FakeAuthGateway } from '@tests/support/doubles/fake-auth-gateway';
import { InMemoryAuthSession } from '@tests/support/doubles/in-memory-auth-session';
import { RecordingSyncProgress } from '@tests/support/doubles/recording-sync-progress';

/**
 * Testing API of the screens (TST-10): the real screens, in English, used the way the player uses them. Behind the
 * account screen are the real use cases, against a fake backend with no accounts, so it refuses every sign-in and
 * the player stays on the screen.
 */
export class AppTestAPI {
  private readonly backend = new FakeAuthGateway();
  private earlierTry: string | null = null;

  /** An earlier try on the same screen, which the backend refuses: it has no accounts. */
  givenThePlayerTriedToSignInWith(email: string): this {
    this.earlierTry = email;
    return this;
  }

  /** The player types it where the email goes, with a password, and signs in. */
  async whenThePlayerSignsInWith(email: string): Promise<this> {
    await this.openTheAccountScreen();
    if (this.earlierTry !== null) {
      await this.signIn(this.earlierTry);
      await screen.findByText('Wrong email or password');
    }
    await this.signIn(email);
    return this;
  }

  thenThePlayerReads(text: string): this {
    expect(screen.getByText(text)).toBeOnTheScreen();
    return this;
  }

  thenTheBackendReceivedOnly(...emails: string[]): this {
    expect(this.backend.emailsReceived).toEqual(emails);
    return this;
  }

  private async openTheAccountScreen(): Promise<void> {
    initI18n(Language.English);
    const session = new InMemoryAuthSession();
    await renderRouter(
      {
        index: () => <Text>home</Text>,
        account: () => (
          <AccountScreen
            login={new LoginUseCase(this.backend, session)}
            register={new RegisterUseCase(this.backend, session)}
            syncProgress={new RecordingSyncProgress()}
            games={[]}
          />
        ),
      },
      { initialUrl: '/account' },
    );
  }

  private async signIn(email: string): Promise<void> {
    await fireEvent.changeText(screen.getByLabelText('Email'), email);
    await fireEvent.changeText(screen.getByLabelText('Password'), 'hexa-1234');
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
  }
}
