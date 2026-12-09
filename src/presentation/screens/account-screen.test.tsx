import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';

import { InvalidCredentialsError } from '@/application/ports/out/auth-errors';
import { AuthSession, LoginInput, RegisterInput } from '@/application/ports/out/auth-gateway';
import { IUseCase } from '@/application/ports/in/use-case';
import { initI18n } from '@/presentation/i18n/i18n';
import { Language } from '@/presentation/i18n/language';

import { RecordingSyncProgress } from '../../../tests/fakes/recording-sync-progress';
import { StubUseCase } from '../../../tests/fakes/stub-use-case';
import { AccountScreen } from './account-screen';
import type { GameOption } from './game-option';

const ANA: AuthSession = { userId: 'user-ana', username: 'ana', token: 'token' };

async function renderAccount(
  login: IUseCase<LoginInput, AuthSession>,
  sync: RecordingSyncProgress,
  games: readonly GameOption[] = [],
) {
  await renderRouter(
    {
      index: () => <Text>home</Text>,
      account: () => (
        <AccountScreen
          login={login}
          register={StubUseCase.returning<RegisterInput, AuthSession>(ANA)}
          syncProgress={sync}
          games={games}
        />
      ),
    },
    { initialUrl: '/account' },
  );
}

async function signIn() {
  await fireEvent.changeText(screen.getByLabelText('Email'), 'ana@example.com');
  await fireEvent.changeText(screen.getByLabelText('Password'), 'secret-password');
  await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
}

describe('AccountScreen', () => {
  beforeAll(() => initI18n(Language.English));

  it('should_show_invalid_credentials_message_when_login_rejects_with_invalid_credentials', async () => {
    // Arrange
    const login = StubUseCase.failing<LoginInput, AuthSession>(new InvalidCredentialsError());
    await renderAccount(login, new RecordingSyncProgress());

    // Act
    await signIn();

    // Assert
    expect(await screen.findByText('Wrong email or password')).toBeOnTheScreen();
  });

  it('should_sync_every_game_and_return_home_when_login_succeeds', async () => {
    // Arrange
    const sync = new RecordingSyncProgress();
    const games = [
      { gameId: 'game-a', hasLevels: false },
      { gameId: 'game-b', hasLevels: true },
    ];
    await renderAccount(StubUseCase.returning<LoginInput, AuthSession>(ANA), sync, games);

    // Act
    await signIn();

    // Assert
    expect(await screen.findByText('home')).toBeOnTheScreen();
    expect(sync.synced).toEqual(['game-a', 'game-b']);
  });
});
