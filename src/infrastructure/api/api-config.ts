/**
 * The backend's base URL, from `EXPO_PUBLIC_API_URL`. Expo inlines only a literal
 * `process.env.EXPO_PUBLIC_…` read at build time, which is why the default lives here and not in the caller.
 * Trailing slashes are dropped so paths can always start with `/`.
 */
export function apiBaseUrl(
  configured: string | undefined = process.env.EXPO_PUBLIC_API_URL,
): string {
  const url = configured?.trim();
  if (!url) {
    throw new Error('EXPO_PUBLIC_API_URL is not set: copy .env.example to .env and set it');
  }
  return url.replace(/\/+$/, '');
}
