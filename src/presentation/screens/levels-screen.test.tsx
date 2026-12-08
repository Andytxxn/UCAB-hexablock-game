import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';

import { GetLevelsInput, LevelWithState } from '@/application/use-cases/get-levels';
import { LevelState } from '@/domain/progress/level-state';
import { initI18n } from '@/presentation/i18n/i18n';
import { Language } from '@/presentation/i18n/language';

import { fakeLevel } from '../../../tests/fakes/fake-level';
import { StubUseCase } from '../../../tests/fakes/stub-use-case';
import { LevelsScreen } from './levels-screen';

const GAME = 'fake-game';

const withStates = (...states: LevelState[]): LevelWithState[] =>
  states.map((state, i) => ({ level: fakeLevel(GAME, i + 1), state }));

async function renderLevels(levels: readonly LevelWithState[]) {
  const getLevels = StubUseCase.returning<GetLevelsInput, readonly LevelWithState[]>(levels);
  await renderRouter(
    {
      'games/[gameId]/levels': () => <LevelsScreen gameId={GAME} getLevels={getLevels} />,
      'games/[gameId]/play': () => <Text>play</Text>,
    },
    { initialUrl: `/games/${GAME}/levels` },
  );
}

describe('LevelsScreen', () => {
  beforeAll(() => initI18n(Language.English));

  it('should_not_open_the_match_when_a_locked_level_is_pressed', async () => {
    // Arrange
    await renderLevels(withStates(LevelState.Unlocked, LevelState.Locked));
    const locked = await screen.findByRole('button', { name: /Level 2/ });

    // Act
    await fireEvent.press(locked);

    // Assert
    expect(locked).toBeDisabled();
    expect(screen).toHavePathname(`/games/${GAME}/levels`);
  });

  it('should_open_the_match_of_that_level_when_an_unlocked_level_is_pressed', async () => {
    // Arrange
    await renderLevels(withStates(LevelState.Completed, LevelState.Unlocked, LevelState.Locked));

    // Act
    await fireEvent.press(await screen.findByRole('button', { name: /Level 2/ }));

    // Assert
    expect(screen).toHavePathname(`/games/${GAME}/play`);
    expect(screen).toHaveSearchParams({ gameId: GAME, level: '2' });
  });

  it('should_count_completed_levels_when_showing_progress', async () => {
    // Arrange
    const levels = withStates(
      LevelState.Completed,
      LevelState.Completed,
      LevelState.Unlocked,
      LevelState.Locked,
    );

    // Act
    await renderLevels(levels);

    // Assert
    expect(await screen.findByText('2/4 completed')).toBeOnTheScreen();
  });
});
