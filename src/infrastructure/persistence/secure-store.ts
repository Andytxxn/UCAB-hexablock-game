/**
 * The part of expo-secure-store the session uses: an encrypted key-value store on the device (Keychain on iOS,
 * Keystore on Android). The composition root passes the expo module itself; tests pass an in-memory store.
 */
export interface ISecureStore {
  getItemAsync(key: string): Promise<string | null>;
  setItemAsync(key: string, value: string): Promise<void>;
  deleteItemAsync(key: string): Promise<void>;
}
