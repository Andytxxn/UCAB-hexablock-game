/** The player's settings. `language` is a language code ('es', 'en'): the languages themselves live in presentation. */
export interface Preferences {
  readonly language: string;
  readonly soundOn: boolean;
}

/** Output port: where the player's preferences are kept on the device. */
export interface IPreferencesRepository {
  /** The saved preferences, or `undefined` when nothing (readable) has been saved. */
  load(): Promise<Preferences | undefined>;
  save(preferences: Preferences): Promise<void>;
}
