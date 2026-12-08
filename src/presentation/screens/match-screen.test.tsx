import { fireEvent, render, screen } from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { initI18n } from '@/presentation/i18n/i18n';
import { Language } from '@/presentation/i18n/language';
import { MatchOutcome } from '@/presentation/viewmodel/match-outcome';

import { fakeLevel } from '../../../tests/fakes/fake-level';
import { FakeVariantModule } from '../../../tests/fakes/fake-variant-module';
import { MatchScreen } from './match-screen';

describe('MatchScreen', () => {
  beforeAll(() => initI18n(Language.English));

  it('should_start_new_match_when_new_match_is_pressed', async () => {
    // Arrange
    const variant = new FakeVariantModule([MatchOutcome.Won, MatchOutcome.Playing]);
    await render(
      <GestureHandlerRootView>
        <MatchScreen gameId="fake-game" variant={variant} />
      </GestureHandlerRootView>,
    );
    await screen.findByText('You won!');

    // Act
    await fireEvent.press(screen.getByRole('button', { name: 'New match' }));

    // Assert
    expect(screen.queryByText('You won!')).not.toBeOnTheScreen();
  });

  it('should_restart_the_same_level_when_retry_is_pressed_after_losing', async () => {
    // Arrange
    const variant = new FakeVariantModule([MatchOutcome.Lost, MatchOutcome.Playing]);
    const findLevel = async () => fakeLevel('fake-game', 3);
    await render(
      <GestureHandlerRootView>
        <MatchScreen gameId="fake-game" variant={variant} findLevel={findLevel} />
      </GestureHandlerRootView>,
    );
    await screen.findByText('You lost');

    // Act
    await fireEvent.press(screen.getByRole('button', { name: 'Retry' }));

    // Assert
    expect(screen.queryByText('You lost')).not.toBeOnTheScreen();
    expect(screen.getByText(/fake-game-3/)).toBeOnTheScreen();
  });
});
