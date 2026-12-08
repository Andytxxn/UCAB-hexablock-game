import { z } from 'zod';

import {
  IPreferencesRepository,
  Preferences,
} from '@/application/ports/out/preferences-repository';

/** The part of expo-sqlite's kv-store (`Storage`) the repository uses. */
export interface KeyValueStore {
  getItemAsync(key: string): Promise<string | null>;
  setItemAsync(key: string, value: string): Promise<void>;
}

const KEY = 'preferences';

const preferencesSchema: z.ZodType<Preferences> = z.object({
  language: z.string(),
  soundOn: z.boolean(),
});

/**
 * Adapter of the preferences port over a key-value store on the device, as JSON under one key. Data that cannot be
 * read (a failed read, corrupt JSON, an older shape) counts as nothing saved, so the defaults apply.
 */
export class KvPreferencesRepository implements IPreferencesRepository {
  constructor(private readonly store: KeyValueStore) {}

  async load(): Promise<Preferences | undefined> {
    try {
      const json = await this.store.getItemAsync(KEY);
      if (json === null) return undefined;
      const parsed = preferencesSchema.safeParse(JSON.parse(json));
      return parsed.success ? parsed.data : undefined;
    } catch {
      return undefined;
    }
  }

  async save(preferences: Preferences): Promise<void> {
    await this.store.setItemAsync(KEY, JSON.stringify(preferences));
  }
}
