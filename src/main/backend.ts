import * as SecureStore from 'expo-secure-store';
import { IUseCase } from '@/application/ports/in/use-case';
import { AuthSession, LoginInput, RegisterInput } from '@/application/ports/out/auth-gateway';
import { IAuthSession } from '@/application/ports/out/auth-session';
import { LeaderboardEntry } from '@/application/ports/out/leaderboard-gateway';
import {
  GetLeaderboardInput,
  GetLeaderboardUseCase,
} from '@/application/use-cases/get-leaderboard';
import { LoginUseCase } from '@/application/use-cases/login';
import { RegisterUseCase } from '@/application/use-cases/register';
import { SyncProgressInput, SyncProgressUseCase } from '@/application/use-cases/sync-progress';
import { GameId } from '@/domain/shared/game-id';
import { HEXA_FIT } from '@/domain/variants/hexa-fit/hexa-fit-id';
import { HEXA_LINES } from '@/domain/variants/hexa-lines/hexa-lines-id';
import { HEXA_MERGE } from '@/domain/variants/hexa-merge/hexa-merge-id';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';
import { apiBaseUrl } from '@/infrastructure/api/api-config';
import { HttpAuthGateway } from '@/infrastructure/api/http-auth-gateway';
import { HttpClient } from '@/infrastructure/api/http-client';
import { HttpLeaderboardGateway } from '@/infrastructure/api/http-leaderboard-gateway';
import { EndlessProgressMapper } from '@/infrastructure/api/progress/endless-progress-mapper';
import { HttpProgressGateway } from '@/infrastructure/api/progress/http-progress-gateway';
import { LevelProgressMapper } from '@/infrastructure/api/progress/level-progress-mapper';
import { fitLevelCodec } from '@/infrastructure/api/variants/hexa-fit-codec';
import { linesHighScoreCodec } from '@/infrastructure/api/variants/hexa-lines-codec';
import { mergeHighScoreCodec } from '@/infrastructure/api/variants/hexa-merge-codec';
import { sortLevelCodec } from '@/infrastructure/api/variants/hexa-sort-codec';
import { SecureStoreAuthSession } from '@/infrastructure/persistence/secure-store-auth-session';
import { logged, loggedAndAuthorized } from './aspects';
import {
  FIT_PROGRESS,
  LINES_PROGRESS,
  MERGE_PROGRESS,
  SORT_PROGRESS,
} from './progress-repositories';
import { UseCaseByGame } from './use-case-by-game';

/** The signed-in user's session, encrypted on the device (expo-secure-store), shared by every use case and the HTTP client. */
export const SESSION: IAuthSession = new SecureStoreAuthSession(SecureStore);

/** What the screens call to reach UCAB-hexablock-api, with no type parameters left. */
export interface Backend {
  readonly login: IUseCase<LoginInput, AuthSession>;
  readonly register: IUseCase<RegisterInput, AuthSession>;
  /** Needs a session (`NotAuthenticatedError` otherwise). */
  readonly getLeaderboard: IUseCase<GetLeaderboardInput, readonly LeaderboardEntry[]>;
  /** Any game, by `gameId`. Needs a session (`NotAuthenticatedError` otherwise). */
  readonly syncProgress: IUseCase<SyncProgressInput, void>;
}

let instance: Backend | undefined;

/**
 * The backend's use cases, built on first use: `apiBaseUrl()` throws when `EXPO_PUBLIC_API_URL` is not set, and
 * the games must still open and save offline without it.
 */
export function backend(): Backend {
  instance ??= buildBackend();
  return instance;
}

function buildBackend(): Backend {
  const http = new HttpClient(apiBaseUrl(), SESSION);
  const auth = new HttpAuthGateway(http);
  const sync = new UseCaseByGame<SyncProgressInput, void>(
    new Map<GameId, IUseCase<SyncProgressInput, void>>([
      [
        HEXA_LINES,
        new SyncProgressUseCase(
          LINES_PROGRESS,
          new HttpProgressGateway(http, new EndlessProgressMapper(linesHighScoreCodec)),
        ),
      ],
      [
        HEXA_MERGE,
        new SyncProgressUseCase(
          MERGE_PROGRESS,
          new HttpProgressGateway(http, new EndlessProgressMapper(mergeHighScoreCodec)),
        ),
      ],
      [
        HEXA_FIT,
        new SyncProgressUseCase(
          FIT_PROGRESS,
          new HttpProgressGateway(http, new LevelProgressMapper(fitLevelCodec)),
        ),
      ],
      [
        HEXA_SORT,
        new SyncProgressUseCase(
          SORT_PROGRESS,
          new HttpProgressGateway(http, new LevelProgressMapper(sortLevelCodec)),
        ),
      ],
    ]),
  );
  return {
    login: logged(new LoginUseCase(auth, SESSION), 'Login'),
    register: logged(new RegisterUseCase(auth, SESSION), 'Register'),
    getLeaderboard: loggedAndAuthorized(
      new GetLeaderboardUseCase(new HttpLeaderboardGateway(http)),
      'GetLeaderboard',
      SESSION,
    ),
    syncProgress: loggedAndAuthorized(sync, 'SyncProgress', SESSION),
  };
}
