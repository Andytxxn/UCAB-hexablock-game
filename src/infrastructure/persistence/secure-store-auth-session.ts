import { z } from 'zod';
import { AuthSession } from '@/application/ports/out/auth-gateway';
import { IAuthSession } from '@/application/ports/out/auth-session';
import { ISecureStore } from './secure-store';

/** Where the session lives in the secure store. Keys allow only letters, digits, `.`, `-` and `_`. */
export const SESSION_KEY = 'hexablock.session';

const sessionSchema = z.object({ userId: z.string(), username: z.string(), token: z.string() });

/**
 * The signed-in user's session, kept encrypted on the device so it outlives closing the app (team decision
 * 2026-12-08: the token is a credential, so it goes to the secure store, not to SQLite). A stored session that
 * cannot be read counts as no session: the player signs in again.
 */
export class SecureStoreAuthSession implements IAuthSession {
  constructor(private readonly store: ISecureStore) {}

  async current(): Promise<AuthSession | null> {
    const text = await this.store.getItemAsync(SESSION_KEY);
    if (text === null) return null;
    try {
      const parsed = sessionSchema.safeParse(JSON.parse(text));
      return parsed.success ? parsed.data : null;
    } catch {
      return null;
    }
  }

  async save(session: AuthSession): Promise<void> {
    await this.store.setItemAsync(SESSION_KEY, JSON.stringify(session));
  }

  async clear(): Promise<void> {
    await this.store.deleteItemAsync(SESSION_KEY);
  }
}
