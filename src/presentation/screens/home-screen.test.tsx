import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';

import { IAuthSession } from '@/application/ports/out/auth-session';
import { initI18n } from '@/presentation/i18n/i18n';
import { Language } from '@/presentation/i18n/language';

import { InMemoryAuthSession } from '../../../tests/fakes/in-memory-auth-session';

import type { GameOption } from './game-option';
import { HomeScreen } from './home-screen';

async function renderHome(
  games: readonly GameOption[],
  session: IAuthSession = new InMemoryAuthSession(),
) {
  await renderRouter({
    index: () => <HomeScreen games={games} session={session} />,
    'games/[gameId]/levels': () => <Text>levels</Text>,
    'games/[gameId]/play': () => <Text>play</Text>,
  });
}

describe('HomeScreen', () => {
  beforeAll(() => initI18n(Language.English));

  it('should_show_every_game_when_it_receives_a_list', async () => {
    // Arrange
    const games = [
      { gameId: 'hexa-lines', hasLevels: false },
      { gameId: 'hexa-fit', hasLevels: true },
    ];

    // Act
    await renderHome(games);

    // Assert
    expect(screen.getByRole('button', { name: 'Hexa Lines' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Hexa Fit' })).toBeOnTheScreen();
  });

  it('should_open_level_selection_when_game_has_levels', async () => {
    // Arrange
    await renderHome([{ gameId: 'game-with-levels', hasLevels: true }]);

    // Act
    await fireEvent.press(screen.getByRole('button', { name: 'games.game-with-levels' }));

    // Assert
    expect(screen).toHavePathname('/games/game-with-levels/levels');
  });

  it('should_open_the_match_when_game_has_no_levels', async () => {
    // Arrange
    await renderHome([{ gameId: 'endless-game', hasLevels: false }]);

    // Act
    await fireEvent.press(screen.getByRole('button', { name: 'games.endless-game' }));

    // Assert
    expect(screen).toHavePathname('/games/endless-game/play');
  });

  it('should_show_username_and_sign_out_when_a_session_exists', async () => {
    // Arrange
    const session = new InMemoryAuthSession();
    await session.save({ userId: 'user-ana', username: 'ana', token: 'token' });

    // Act
    await renderHome([], session);

    // Assert
    expect(await screen.findByText('Signed in as ana')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeOnTheScreen();
  });
});
