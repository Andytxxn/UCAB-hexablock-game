import { SyncAfterSaveDecorator } from '@/application/aspects/sync-after-save-decorator';
import { IUseCase } from '@/application/ports/in/use-case';
import { SaveProgressUseCase } from '@/application/use-cases/save-progress';
import { GameId } from '@/domain/shared/game-id';
import { logged } from './aspects';
import { BACKEND, SESSION } from './backend';
import {
  FIT_PROGRESS,
  LINES_PROGRESS,
  MERGE_PROGRESS,
  SORT_PROGRESS,
} from './progress-repositories';
import { FIT_FACTORY, LINES_FACTORY, MERGE_FACTORY, SORT_FACTORY } from './variant-factories';

/**
 * Sync aspect over a game's save: once the match is on the device, a signed-in player's progress in that game goes
 * to the backend in the background. Saving itself needs no session and no network, so it works offline.
 */
const syncedAfterSave = <TIn, TOut>(save: IUseCase<TIn, TOut>, gameId: GameId) =>
  new SyncAfterSaveDecorator(save, BACKEND.syncProgress, gameId, SESSION);

/**
 * Saving a finished match, one generic `SaveProgressUseCase` per game, each typed by its variant's moves, state and
 * stats, wrapped by logging and then by the sync aspect. The compiler checks here that each factory and repository
 * agree on the progress type.
 */
export const SAVE_LINES_PROGRESS = syncedAfterSave(
  logged(new SaveProgressUseCase(LINES_FACTORY, LINES_PROGRESS), 'SaveProgress'),
  LINES_FACTORY.gameId,
);
export const SAVE_MERGE_PROGRESS = syncedAfterSave(
  logged(new SaveProgressUseCase(MERGE_FACTORY, MERGE_PROGRESS), 'SaveProgress'),
  MERGE_FACTORY.gameId,
);
export const SAVE_FIT_PROGRESS = syncedAfterSave(
  logged(new SaveProgressUseCase(FIT_FACTORY, FIT_PROGRESS), 'SaveProgress'),
  FIT_FACTORY.gameId,
);
export const SAVE_SORT_PROGRESS = syncedAfterSave(
  logged(new SaveProgressUseCase(SORT_FACTORY, SORT_PROGRESS), 'SaveProgress'),
  SORT_FACTORY.gameId,
);
