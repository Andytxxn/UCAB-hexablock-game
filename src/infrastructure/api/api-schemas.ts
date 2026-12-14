import { z } from 'zod';

/**
 * The response bodies of UCAB-hexablock-api, as its DTOs in `src/presentation/http` describe them.
 * Fields the app does not read are left out; zod drops them.
 */

/** `AuthResponseDto`: the body of POST /auth/register and POST /auth/login. */
export const authSessionSchema = z.object({
  userId: z.string(),
  username: z.string(),
  token: z.string(),
});

/** `LeaderboardEntryDto[]`: the body of GET /games/{gameId}/leaderboard. */
export const leaderboardSchema = z.array(
  z.object({ rank: z.number().int(), username: z.string(), score: z.number() }),
);

/** `ProgressResponseDto`: the body of PUT /games/{gameId}/progress. Its `gameId` is not read. */
export const progressSchema = z.object({
  highScore: z.number().int().min(0),
  records: z.array(
    z.object({
      number: z.number().int().min(1),
      stars: z.number().int().min(0).max(3),
      bestScore: z.number().int().min(0),
      completed: z.boolean(),
    }),
  ),
});

/**
 * `LevelDto[]`: the body of GET /games/{gameId}/levels. `data` is the section of the gameId, checked by the
 * game's level decoder, not here. `gameId` is not read.
 */
export const levelsSchema = z.array(
  z.object({
    id: z.string(),
    number: z.number(),
    difficulty: z.string(),
    data: z.record(z.string(), z.unknown()),
  }),
);
