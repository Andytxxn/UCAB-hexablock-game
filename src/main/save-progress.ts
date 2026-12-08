import { SaveProgressUseCase } from '@/application/use-cases/save-progress';
import { logged } from './aspects';
import {
  FIT_PROGRESS,
  LINES_PROGRESS,
  MERGE_PROGRESS,
  SORT_PROGRESS,
} from './progress-repositories';
import { FIT_FACTORY, LINES_FACTORY, MERGE_FACTORY, SORT_FACTORY } from './variant-factories';

/**
 * Saving a finished match on the device, one generic `SaveProgressUseCase` per game, each typed by its variant's
 * moves, state and stats. Only the logging aspect wraps it: saving needs no session and no network, so it works
 * offline. The compiler checks here that each factory and repository agree on the progress type.
 */
export const SAVE_LINES_PROGRESS = logged(
  new SaveProgressUseCase(LINES_FACTORY, LINES_PROGRESS),
  'SaveProgress',
);
export const SAVE_MERGE_PROGRESS = logged(
  new SaveProgressUseCase(MERGE_FACTORY, MERGE_PROGRESS),
  'SaveProgress',
);
export const SAVE_FIT_PROGRESS = logged(
  new SaveProgressUseCase(FIT_FACTORY, FIT_PROGRESS),
  'SaveProgress',
);
export const SAVE_SORT_PROGRESS = logged(
  new SaveProgressUseCase(SORT_FACTORY, SORT_PROGRESS),
  'SaveProgress',
);
