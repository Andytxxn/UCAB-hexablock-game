import { IWebStorage } from '@/infrastructure/persistence/web-storage-store';

/** The browser's `localStorage`, in memory. Two stores over one storage act like reloading the page. */
export class InMemoryWebStorage implements IWebStorage {
  private readonly values = new Map<string, string>();

  constructor(seed: Record<string, string> = {}) {
    Object.entries(seed).forEach(([key, value]) => this.values.set(key, value));
  }

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }
}
