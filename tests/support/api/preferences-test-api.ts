import { Preferences } from '@/application/ports/out/preferences-repository';
import { GetPreferencesUseCase } from '@/application/use-cases/get-preferences';
import { SavePreferencesUseCase } from '@/application/use-cases/save-preferences';
import { InMemoryPreferencesRepository } from '@tests/support/doubles/in-memory-preferences-repository';
import { RecordingSoundPlayer } from '@tests/support/doubles/recording-sound-player';

/**
 * Testing API of the settings (FUN-10, FUN-11): the language and the sound the player chose, kept in
 * memory, with a sound player that records whether it was muted. After a change, what `then…` reads is
 * what the app would read the next time it asks for the preferences.
 */
export class PreferencesTestAPI {
  private deviceLanguage = 'es';
  private readonly repository = new InMemoryPreferencesRepository();
  private readonly player = new RecordingSoundPlayer();
  private preferences?: Preferences;

  givenTheDeviceLanguageIs(language: string): this {
    this.deviceLanguage = language;
    return this;
  }

  async whenThePreferencesAreRead(): Promise<this> {
    this.preferences = await this.read();
    return this;
  }

  async whenThePlayerChoosesTheLanguage(language: string): Promise<this> {
    return this.save({ ...(await this.read()), language });
  }

  async whenThePlayerTurnsTheSoundOff(): Promise<this> {
    return this.save({ ...(await this.read()), soundOn: false });
  }

  thenTheLanguageIs(language: string): this {
    expect(this.preferences?.language).toBe(language);
    return this;
  }

  thenTheSoundIsOn(): this {
    expect(this.preferences?.soundOn).toBe(true);
    return this;
  }

  thenTheSoundIsOff(): this {
    expect(this.preferences?.soundOn).toBe(false);
    return this;
  }

  thenTheSoundPlayerIsMuted(): this {
    expect(this.player.muted).toBe(true);
    return this;
  }

  private read(): Promise<Preferences> {
    return new GetPreferencesUseCase(this.repository, {
      language: this.deviceLanguage,
      soundOn: true,
    }).execute();
  }

  private async save(preferences: Preferences): Promise<this> {
    await new SavePreferencesUseCase(this.repository, this.player).execute(preferences);
    this.preferences = await this.read();
    return this;
  }
}
