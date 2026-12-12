import { IUseCase } from '@/application/ports/in/use-case';
import { ResetProgressUseCase } from '@/application/use-cases/reset-progress';
import { SignOutUseCase } from '@/application/use-cases/sign-out';
import { logged } from './aspects';
import { SESSION } from './backend';
import {
  FIT_PROGRESS,
  LINES_PROGRESS,
  MERGE_PROGRESS,
  SORT_PROGRESS,
} from './progress-repositories';
import { FIT_FACTORY, LINES_FACTORY, MERGE_FACTORY, SORT_FACTORY } from './variant-factories';

/**
 * Signing out: one generic `ResetProgressUseCase` per game, each typed by its variant, so the compiler checks here
 * that each factory and repository agree on the progress type; then the session is cleared. Wrapped by logging, with
 * no authorization aspect: signing out must work even when the session can no longer be read. A new game is one more
 * reset here.
 */
export const SIGN_OUT: IUseCase<void, void> = logged(
  new SignOutUseCase(
    [
      new ResetProgressUseCase(LINES_FACTORY, LINES_PROGRESS),
      new ResetProgressUseCase(FIT_FACTORY, FIT_PROGRESS),
      new ResetProgressUseCase(SORT_FACTORY, SORT_PROGRESS),
      new ResetProgressUseCase(MERGE_FACTORY, MERGE_PROGRESS),
    ],
    SESSION,
  ),
  'SignOut',
);
