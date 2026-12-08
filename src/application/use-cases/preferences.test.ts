import { InMemoryPreferencesRepository } from '../../../tests/fakes/in-memory-preferences-repository';
import { RecordingSoundPlayer } from '../../../tests/fakes/recording-sound-player';
import { GetPreferencesUseCase } from './get-preferences';
import { SavePreferencesUseCase } from './save-preferences';

describe('preferences use cases', () => {
  it('should_return_device_language_and_sound_on_when_nothing_is_saved', async () => {
    // Arrange
    const deviceDefaults = { language: 'en', soundOn: true };
    const getPreferences = new GetPreferencesUseCase(
      new InMemoryPreferencesRepository(),
      deviceDefaults,
    );

    // Act
    const preferences = await getPreferences.execute();

    // Assert
    expect(preferences).toEqual({ language: 'en', soundOn: true });
  });

  it('should_store_and_mute_the_player_when_sound_is_turned_off', async () => {
    // Arrange
    const repository = new InMemoryPreferencesRepository({ language: 'es', soundOn: true });
    const player = new RecordingSoundPlayer();
    const savePreferences = new SavePreferencesUseCase(repository, player);

    // Act
    await savePreferences.execute({ language: 'es', soundOn: false });

    // Assert
    expect(repository.saved).toEqual({ language: 'es', soundOn: false });
    expect(player.muted).toBe(true);
  });
});
