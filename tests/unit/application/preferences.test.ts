import { PreferencesTestAPI } from '@tests/support/api/preferences-test-api';

describe('Preferences: the language and the sound the player chose (FUN-10, FUN-11)', () => {
  it('should_use_the_language_of_the_device_and_sound_on_when_nothing_was_saved', async () => {
    // Arrange
    const settings = new PreferencesTestAPI().givenTheDeviceLanguageIs('en');

    // Act
    await settings.whenThePreferencesAreRead();

    // Assert
    settings.thenTheLanguageIs('en').thenTheSoundIsOn();
  });

  it('should_remember_the_language_when_the_player_changes_it', async () => {
    // Arrange
    const settings = new PreferencesTestAPI().givenTheDeviceLanguageIs('en');

    // Act
    await settings.whenThePlayerChoosesTheLanguage('es');

    // Assert
    settings.thenTheLanguageIs('es').thenTheSoundIsOn();
  });

  it('should_remember_the_choice_and_mute_the_sound_when_the_player_turns_sound_off', async () => {
    // Arrange
    const settings = new PreferencesTestAPI().givenTheDeviceLanguageIs('en');

    // Act
    await settings.whenThePlayerTurnsTheSoundOff();

    // Assert
    settings.thenTheSoundIsOff().thenTheSoundPlayerIsMuted().thenTheLanguageIs('en');
  });
});
