import { InvalidValueError } from './invalid-value-error';

const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * Identifier of a game variant ("hexa-lines", "hexa-fit", ...).
 *
 * Open set: the domain only checks the format. Which ids exist is decided by the variant modules
 * registered in the composition root, so a fifth variant needs no change here.
 */
export class GameId {
  private constructor(readonly value: string) {}

  static of(value: string): GameId {
    if (!KEBAB_CASE.test(value)) {
      throw new InvalidValueError(
        `Invalid game id: "${value}". Expected lowercase kebab-case, e.g. "hexa-lines".`,
      );
    }
    return new GameId(value);
  }

  equals(other: GameId): boolean {
    return this.value === other.value;
  }
}
