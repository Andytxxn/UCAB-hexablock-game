import { InvalidGameIdError } from './progress-errors';

/**
 * Identifier of a game variant ("hexa-lines", "hexa-fit", ...).
 *
 * Branded open string: the domain only checks the format. Which ids exist is decided by the variant
 * modules registered in the composition root, so a fifth variant needs no change here.
 */
export type GameId = string & { readonly __brand: 'GameId' };

const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function isGameId(value: string): value is GameId {
  return KEBAB_CASE.test(value);
}

export function toGameId(value: string): GameId {
  if (!isGameId(value)) {
    throw new InvalidGameIdError(value);
  }
  return value;
}
