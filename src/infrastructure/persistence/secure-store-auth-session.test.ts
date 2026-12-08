import { InMemorySecureStore } from '../../../tests/fakes/in-memory-secure-store';
import { SESSION_KEY, SecureStoreAuthSession } from './secure-store-auth-session';

const ANA = { userId: 'u-1', username: 'ana', token: 'jwt-token' };

describe('SecureStoreAuthSession', () => {
  it('should_have_no_session_when_nobody_has_signed_in', async () => {
    // Arrange
    const session = new SecureStoreAuthSession(new InMemorySecureStore());

    // Act
    const current = await session.current();

    // Assert
    expect(current).toBeNull();
  });

  it('should_restore_the_session_when_the_app_is_opened_again', async () => {
    // Arrange
    const store = new InMemorySecureStore();
    await new SecureStoreAuthSession(store).save(ANA);

    // Act
    const current = await new SecureStoreAuthSession(store).current();

    // Assert
    expect(current).toEqual(ANA);
  });

  it('should_have_no_session_when_the_session_was_cleared', async () => {
    // Arrange
    const store = new InMemorySecureStore();
    await new SecureStoreAuthSession(store).save(ANA);
    await new SecureStoreAuthSession(store).clear();

    // Act
    const current = await new SecureStoreAuthSession(store).current();

    // Assert
    expect(current).toBeNull();
  });

  it('should_have_no_session_when_the_stored_session_is_unreadable', async () => {
    // Arrange
    const store = new InMemorySecureStore({ [SESSION_KEY]: '{"userId":"u-1"}' });

    // Act
    const current = await new SecureStoreAuthSession(store).current();

    // Assert
    expect(current).toBeNull();
  });
});
