import {
  IPreferencesRepository,
  Preferences,
} from '@/application/ports/out/preferences-repository';

/** Keeps the preferences in memory; starts empty unless given some. */
export class InMemoryPreferencesRepository implements IPreferencesRepository {
  constructor(public saved?: Preferences) {}

  async load(): Promise<Preferences | undefined> {
    return this.saved;
  }

  async save(preferences: Preferences): Promise<void> {
    this.saved = preferences;
  }
}
