import { ISecureStore } from './secure-store';

/** The part of the browser's Web Storage (`localStorage`) the store uses. */
export interface IWebStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/**
 * The session's key-value store on web, where expo-secure-store does not exist: it keeps the values in the
 * browser's `localStorage`, which is NOT encrypted and is readable by any script on the page. It exists so the
 * team can test the app in a browser; Android and iOS keep the encrypted store. With no storage (the page
 * rendered on the server) it holds nothing: there is no session.
 */
export class WebStorageStore implements ISecureStore {
  constructor(private readonly storage: IWebStorage | undefined) {}

  async getItemAsync(key: string): Promise<string | null> {
    return this.storage?.getItem(key) ?? null;
  }

  async setItemAsync(key: string, value: string): Promise<void> {
    this.storage?.setItem(key, value);
  }

  async deleteItemAsync(key: string): Promise<void> {
    this.storage?.removeItem(key);
  }
}
