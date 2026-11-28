import { IUseCase } from '@/application/ports/in/use-case';
import { AuthSession, IAuthGateway, LoginInput } from '@/application/ports/out/auth-gateway';
import { IAuthSession } from '@/application/ports/out/auth-session';

/** Signs in on the backend and keeps the session on the device. Nothing is stored on failure. */
export class LoginUseCase implements IUseCase<LoginInput, AuthSession> {
  constructor(
    private readonly auth: IAuthGateway,
    private readonly session: IAuthSession,
  ) {}

  async execute(input: LoginInput): Promise<AuthSession> {
    const session = await this.auth.login(input);
    await this.session.save(session);
    return session;
  }
}
