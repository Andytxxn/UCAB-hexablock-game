import { IUseCase } from '@/application/ports/in/use-case';
import { AuthSession, IAuthGateway, RegisterInput } from '@/application/ports/out/auth-gateway';
import { IAuthSession } from '@/application/ports/out/auth-session';

/** Creates an account on the backend and keeps its session on the device. Nothing is stored on failure. */
export class RegisterUseCase implements IUseCase<RegisterInput, AuthSession> {
  constructor(
    private readonly auth: IAuthGateway,
    private readonly session: IAuthSession,
  ) {}

  async execute(input: RegisterInput): Promise<AuthSession> {
    const session = await this.auth.register(input);
    await this.session.save(session);
    return session;
  }
}
