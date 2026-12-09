import { AuthSession } from '@/application/ports/out/auth-gateway';

/** Object Mother: the session of a signed-in player. */
export class SessionMother {
  static ofAna(): AuthSession {
    return { userId: 'user-ana', username: 'ana', token: 'token-of-ana' };
  }
}
