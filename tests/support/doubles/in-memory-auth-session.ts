import { AuthSession } from '@/application/ports/out/auth-gateway';
import { IAuthSession } from '@/application/ports/out/auth-session';

export class InMemoryAuthSession implements IAuthSession {
  private session: AuthSession | null = null;

  async current(): Promise<AuthSession | null> {
    return this.session;
  }

  async save(session: AuthSession): Promise<void> {
    this.session = session;
  }

  async clear(): Promise<void> {
    this.session = null;
  }
}
