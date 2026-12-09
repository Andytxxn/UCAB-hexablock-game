import { fireEvent, render, screen } from '@testing-library/react-native';
import { useLocalSearchParams } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { initI18n } from '@/presentation/i18n/i18n';
import { Language } from '@/presentation/i18n/language';
import { MatchOutcome } from '@/presentation/viewmodel/match-outcome';

import { fakeLevel } from '../../../tests/fakes/fake-level';
import { FakeVariantModule } from '../../../tests/fakes/fake-variant-module';
import { MatchScreen } from './match-screen';

describe('MatchScreen', () => {
  beforeAll(() => initI18n(Language.English));

  it('should_show_progress_bar_only_when_view_has_progress', async () => {
    // Arrange
    const progress = { label: 'match.goals', current: 3, target: 5 };
    const withProgress = new FakeVariantModule([MatchOutcome.Playing], 0, progress);
    const withoutProgress = new FakeVariantModule([MatchOutcome.Playing]);

    // Act
    const shown = await render(
      <GestureHandlerRootView>
        <MatchScreen gameId="fake-game" variant={withProgress} />
      </GestureHandlerRootView>,
    );
    const barText = await screen.findByText('Goals: 3/5');
    await shown.unmount();
    await render(
      <GestureHandlerRootView>
        <MatchScreen gameId="fake-game" variant={withoutProgress} />
      </GestureHandlerRootView>,
    );
    await screen.findByText('Score: 0');

    // Assert
    expect(barText).toBeTruthy();
    expect(screen.queryByRole('progressbar')).not.toBeOnTheScreen();
  });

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
    const findLevel = async (number: number) => fakeLevel('fake-game', number);
    await render(
      <GestureHandlerRootView>
        <MatchScreen gameId="fake-game" variant={variant} level={3} findLevel={findLevel} />
      </GestureHandlerRootView>,
    );
    await screen.findByText('You lost');

    // Act
    await fireEvent.press(screen.getByRole('button', { name: 'Retry' }));

    // Assert
    expect(screen.queryByText('You lost')).not.toBeOnTheScreen();
    expect(screen.getByText(/fake-game-3/)).toBeOnTheScreen();
  });

  it('should_show_the_score_and_start_the_next_level_when_next_level_is_pressed', async () => {
    // Arrange
    const variant = new FakeVariantModule([MatchOutcome.Won, MatchOutcome.Playing], 120);
    const findLevel = async (number: number) =>
      number <= 4 ? fakeLevel('fake-game', number) : null;
    const Play = () => {
      const { level } = useLocalSearchParams<{ level: string }>();
      return (
        <GestureHandlerRootView>
          <MatchScreen
            gameId="fake-game"
            variant={variant}
            level={Number(level)}
            findLevel={findLevel}
          />
        </GestureHandlerRootView>
      );
    };
    await renderRouter(
      { 'games/[gameId]/play': Play },
      { initialUrl: '/games/fake-game/play?level=3' },
    );
    expect(await screen.findByText('Score: 120')).toBeOnTheScreen();

    // Act
    await fireEvent.press(await screen.findByRole('button', { name: 'Next level' }));

    // Assert
    expect(screen).toHavePathname('/games/fake-game/play');
    expect(screen).toHaveSearchParams({ gameId: 'fake-game', level: '4' });
    expect(await screen.findByText(/fake-game-4/)).toBeOnTheScreen();
    expect(screen.queryByText('You won!')).not.toBeOnTheScreen();
  });
});
