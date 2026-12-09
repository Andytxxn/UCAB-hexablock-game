import { IUseCase } from '@/application/ports/in/use-case';
import { IAuthSession } from '@/application/ports/out/auth-session';
import { SyncProgressInput } from '@/application/use-cases/sync-progress';
import { GameId } from '@/domain/shared/game-id';

import { UseCaseDecorator } from './use-case-decorator';

/**
 * Sync aspect: once the wrapped use case has saved a match on the device, sends that game's progress to the
 * backend when a user is signed in. The sync runs in the background, so the player never waits for the network,
 * and its errors (no network, no backend configured, expired session) never reach the match: the progress is
 * already on the device and the next save syncs again. The sync it receives is wrapped by the logging aspect,
 * so its failures are still logged.
 */
export class SyncAfterSaveDecorator<TIn, TOut> extends UseCaseDecorator<TIn, TOut> {
  constructor(
    inner: IUseCase<TIn, TOut>,
    private readonly sync: IUseCase<SyncProgressInput, void>,
    private readonly gameId: GameId,
    private readonly session: IAuthSession,
  ) {
    super(inner);
  }

  async execute(input: TIn): Promise<TOut> {
    const result = await this.inner.execute(input);
    void this.syncInBackground();
    return result;
  }

  private async syncInBackground(): Promise<void> {
    try {
      if ((await this.session.current()) !== null) {
        await this.sync.execute({ gameId: this.gameId });
      }
    } catch {
      // Offline or failed: the progress stays on the device until the next sync.
    }
  }
}
