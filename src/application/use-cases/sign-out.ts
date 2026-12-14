import { IUseCase } from '@/application/ports/in/use-case';
import { IAuthSession } from '@/application/ports/out/auth-session';

/**
 * Signs the player out without leaving their progress to the next account. The progress on the device belongs
 * to no account, and signing in syncs it, so first every game's progress goes back to empty (`resets`, one
 * ResetProgressUseCase per game) and only then is the session cleared. If a reset fails, the session stays open:
 * what is left on the device still belongs to the same account.
 */
export class SignOutUseCase implements IUseCase<void, void> {
  constructor(
    private readonly resets: readonly IUseCase<void, void>[],
    private readonly session: IAuthSession,
  ) {}

  async execute(): Promise<void> {
    await Promise.all(this.resets.map((reset) => reset.execute()));
    await this.session.clear();
  }
}
