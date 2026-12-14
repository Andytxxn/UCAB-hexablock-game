import { IUseCase } from '@/application/ports/in/use-case';
import {
  IPreferencesRepository,
  Preferences,
} from '@/application/ports/out/preferences-repository';
import { ISoundPlayer } from '@/application/ports/out/sound-player';

/** Saves the player's preferences and applies the sound one: the player is muted or unmuted at once. */
export class SavePreferencesUseCase implements IUseCase<Preferences, void> {
  constructor(
    private readonly preferences: IPreferencesRepository,
    private readonly player: ISoundPlayer,
  ) {}

  async execute(preferences: Preferences): Promise<void> {
    await this.preferences.save(preferences);
    this.player.setMuted(!preferences.soundOn);
  }
}
