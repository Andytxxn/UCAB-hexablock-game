import { IAuthSession } from '@/application/ports/out/auth-session';
import { FetchFn, HttpClient } from '@/infrastructure/api/http-client';
import { HttpLevelSource } from '@/infrastructure/api/http-level-source';
import { CachedLevelSource } from '@/infrastructure/levels/cached-level-source';
import { FallbackLevelSource } from '@/infrastructure/levels/fallback-level-source';
import { ILevelSource } from '@/infrastructure/levels/level-source';

/** How long the level screen waits for the API before it shows the bundled levels. Other requests keep 10 s. */
export const LEVELS_TIMEOUT_MS = 4_000;

/** Where UCAB-hexablock-api is; `fetch` is the real one unless a test passes a fake network. */
export interface LevelApi {
  readonly baseUrl: string;
  readonly session: IAuthSession;
  readonly fetch?: FetchFn;
}

/**
 * Where the level games read their levels (FUN-05, SPEC §10): the API, kept in memory once downloaded, and the
 * bundled files when the API fails, does not answer in time or has no levels. Only downloads are cached, so a
 * game opened offline tries the API again next time. Without an API, the bundled files alone.
 */
export function levelSource(bundled: ILevelSource, api?: LevelApi): ILevelSource {
  if (!api) return bundled;
  const http = new HttpClient(api.baseUrl, api.session, {
    fetch: api.fetch,
    timeoutMs: LEVELS_TIMEOUT_MS,
  });
  return new FallbackLevelSource(new CachedLevelSource(new HttpLevelSource(http)), bundled);
}
