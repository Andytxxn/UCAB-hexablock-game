import {
  SESSION_KEY,
  SecureStoreAuthSession,
} from '@/infrastructure/persistence/secure-store-auth-session';
import { InMemorySecureStore } from '../../tests/fakes/in-memory-secure-store';
import { sessionStore } from './session-store';

const ANA = { userId: 'u-1', username: 'ana', token: 'jwt-token' };

describe('sessionStore', () => {
  it('should_keep_the_session_in_the_browser_store_when_the_app_runs_on_web', async () => {
    // Arrange
    const stores = { device: new InMemorySecureStore(), browser: new InMemorySecureStore() };

    // Act
    await new SecureStoreAuthSession(sessionStore('web', stores)).save(ANA);

    // Assert
    expect(await stores.browser.getItemAsync(SESSION_KEY)).not.toBeNull();
  });

  it.each(['android', 'ios'])(
    'should_keep_the_session_in_the_encrypted_device_store_when_the_app_runs_on_%s',
    async (platform) => {
      // Arrange
      const stores = { device: new InMemorySecureStore(), browser: new InMemorySecureStore() };

      // Act
      await new SecureStoreAuthSession(sessionStore(platform, stores)).save(ANA);

      // Assert
      expect(await stores.device.getItemAsync(SESSION_KEY)).not.toBeNull();
    },
  );
});
