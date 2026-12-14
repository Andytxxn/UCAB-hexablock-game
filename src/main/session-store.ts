import { ISecureStore } from '@/infrastructure/persistence/secure-store';

/** The key-value stores the session can live in. */
export interface SessionStores {
  /** Encrypted on the device (expo-secure-store): Android and iOS. */
  readonly device: ISecureStore;
  /** The browser's storage, where expo-secure-store does not exist. */
  readonly browser: ISecureStore;
}

/** Where the session is kept on `platform` (React Native's `Platform.OS`): the browser on web, the device otherwise. */
export function sessionStore(platform: string, stores: SessionStores): ISecureStore {
  return platform === 'web' ? stores.browser : stores.device;
}
