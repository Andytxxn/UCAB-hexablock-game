import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { GetPreferencesUseCase } from '@/application/use-cases/get-preferences';
import { SavePreferencesUseCase } from '@/application/use-cases/save-preferences';
import { initI18n } from '@/presentation/i18n/i18n';
import { Language } from '@/presentation/i18n/language';

import { InMemoryPreferencesRepository } from '../../../tests/fakes/in-memory-preferences-repository';
import { RecordingSoundPlayer } from '../../../tests/fakes/recording-sound-player';
import { SettingsScreen } from './settings-screen';

const SPANISH_WITH_SOUND = { language: Language.Spanish, soundOn: true };

async function renderSettings(repository: InMemoryPreferencesRepository) {
  await render(
    <SettingsScreen
      getPreferences={new GetPreferencesUseCase(repository, SPANISH_WITH_SOUND)}
      savePreferences={new SavePreferencesUseCase(repository, new RecordingSoundPlayer())}
    />,
  );
  await screen.findByRole('switch');
}

describe('SettingsScreen', () => {
  beforeEach(() => initI18n(Language.Spanish));

  it('should_show_english_texts_when_english_is_chosen', async () => {
    // Arrange
    await renderSettings(new InMemoryPreferencesRepository());

    // Act
    await fireEvent.press(screen.getByRole('button', { name: 'English' }));

    // Assert
    expect(await screen.findByRole('header', { name: 'Settings' })).toBeOnTheScreen();
  });

  it('should_save_sound_off_when_the_switch_is_turned_off', async () => {
    // Arrange
    const repository = new InMemoryPreferencesRepository();
    await renderSettings(repository);

    // Act
    await fireEvent(screen.getByRole('switch', { name: 'Sonido' }), 'valueChange', false);

    // Assert
    await waitFor(() => expect(repository.saved).toEqual({ language: 'es', soundOn: false }));
  });
});
