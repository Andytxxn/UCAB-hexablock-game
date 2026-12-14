import { ISecureStore } from '@/infrastructure/persistence/secure-store';

/** The device's encrypted key-value store, in memory. Two sessions over one store act like reopening the app. */
export class InMemorySecureStore implements ISecureStore {
  private readonly values = new Map<string, string>();

  constructor(seed: Record<string, string> = {}) {
    Object.entries(seed).forEach(([key, value]) => this.values.set(key, value));
  }

  async getItemAsync(key: string): Promise<string | null> {
    return this.values.get(key) ?? null;
  }

  async setItemAsync(key: string, value: string): Promise<void> {
    this.values.set(key, value);
  }

  async deleteItemAsync(key: string): Promise<void> {
    this.values.delete(key);
  }
}
