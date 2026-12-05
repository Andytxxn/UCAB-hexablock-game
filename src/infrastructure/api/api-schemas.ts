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
