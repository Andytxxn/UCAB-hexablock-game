import { AuthSession } from './auth-gateway';

/** The session of the signed-in user, stored on the device. */
export interface IAuthSession {
  current(): Promise<AuthSession | null>;
  save(session: AuthSession): Promise<void>;
  clear(): Promise<void>;
}
