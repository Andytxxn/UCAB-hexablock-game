import { InMemoryWebStorage } from '../../../tests/fakes/in-memory-web-storage';
import { SESSION_KEY, SecureStoreAuthSession } from './secure-store-auth-session';
import { WebStorageStore } from './web-storage-store';

const ANA = { userId: 'u-1', username: 'ana', token: 'jwt-token' };

describe('WebStorageStore', () => {
  it('should_restore_the_session_when_the_page_is_reloaded', async () => {
    // Arrange
    const storage = new InMemoryWebStorage();
    await new SecureStoreAuthSession(new WebStorageStore(storage)).save(ANA);

    // Act
    const current = await new SecureStoreAuthSession(new WebStorageStore(storage)).current();

    // Assert
    expect(current).toEqual(ANA);
  });

  it('should_keep_the_session_in_the_browser_storage_when_the_player_signs_in', async () => {
    // Arrange
    const storage = new InMemoryWebStorage();
    const session = new SecureStoreAuthSession(new WebStorageStore(storage));

    // Act
    await session.save(ANA);

    // Assert
    expect(JSON.parse(storage.getItem(SESSION_KEY) ?? 'null')).toEqual(ANA);
  });

  it('should_remove_the_session_from_the_browser_storage_when_it_is_cleared', async () => {
    // Arrange
    const storage = new InMemoryWebStorage({ [SESSION_KEY]: JSON.stringify(ANA) });
    const session = new SecureStoreAuthSession(new WebStorageStore(storage));

    // Act
    await session.clear();

    // Assert
    expect(storage.getItem(SESSION_KEY)).toBeNull();
  });

  it('should_have_no_session_when_the_browser_has_no_storage', async () => {
    // Arrange
    const session = new SecureStoreAuthSession(new WebStorageStore(undefined));

    // Act
    const current = await session.current();

    // Assert
    expect(current).toBeNull();
  });
});
