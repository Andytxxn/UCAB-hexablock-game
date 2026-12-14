/** Languages the app is translated into (FUN-11). Settings lists them from this enum. */
export enum Language {
  Spanish = 'es',
  English = 'en',
}

const SUPPORTED: readonly string[] = Object.values(Language);

/** The device language when the app supports it, Spanish otherwise. */
export function resolveLanguage(code?: string): Language {
  return SUPPORTED.includes(code ?? '') ? (code as Language) : Language.Spanish;
}
