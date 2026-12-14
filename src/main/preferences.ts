import { getLocales } from 'expo-localization';
import Storage from 'expo-sqlite/kv-store';

import { IUseCase } from '@/application/ports/in/use-case';
import { Preferences } from '@/application/ports/out/preferences-repository';
import { GetPreferencesUseCase } from '@/application/use-cases/get-preferences';
import { SavePreferencesUseCase } from '@/application/use-cases/save-preferences';
import { KvPreferencesRepository } from '@/infrastructure/persistence/kv-preferences-repository';
import { initI18n } from '@/presentation/i18n/i18n';
import { resolveLanguage } from '@/presentation/i18n/language';
import { logged } from './aspects';
import { playInSilentMode, SOUND_PLAYER } from './audio';

/** With nothing saved: the device language (Spanish if the app does not support it) and sound on. */
const DEFAULTS: Preferences = {
  language: resolveLanguage(getLocales()[0]?.languageCode ?? undefined),
  soundOn: true,
};

const repository = new KvPreferencesRepository(Storage);

/** What the settings screen calls: reading and saving the player's preferences, both logged. */
export const PREFERENCES: {
  readonly get: IUseCase<void, Preferences>;
  readonly save: IUseCase<Preferences, void>;
} = {
  get: logged(new GetPreferencesUseCase(repository, DEFAULTS), 'GetPreferences'),
  save: logged(new SavePreferencesUseCase(repository, SOUND_PLAYER), 'SavePreferences'),
};

let started: Promise<void> | undefined;

/**
 * Applies the saved preferences when the app opens: the language, then the sound. It never rejects, so the app is
 * always shown: each step that fails falls back to the defaults. It runs once, however many times it is called.
 */
export function startApp(): Promise<void> {
  started ??= start();
  return started;
}

async function start(): Promise<void> {
  const preferences = await PREFERENCES.get.execute().catch(() => DEFAULTS);
  try {
    initI18n(resolveLanguage(preferences.language));
  } catch {
    try {
      initI18n(resolveLanguage(DEFAULTS.language));
    } catch {
      // The screens still render, showing their keys.
    }
  }
  playInSilentMode();
  try {
    // Muted first: with sound off, not one instant of music plays.
    SOUND_PLAYER.setMuted(!preferences.soundOn);
    SOUND_PLAYER.startMusic();
  } catch {
    // The game goes on without sound.
  }
}
