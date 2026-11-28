/** A value object was given a value that breaks its invariant. */
export class InvalidValueError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidValueError';
  }
}

/** Throws unless `value` is an integer >= 0. Shared by the value objects that wrap a count. */
export function requireNaturalNumber(value: number, what: string): number {
  if (!Number.isInteger(value) || value < 0) {
    throw new InvalidValueError(`${what} must be an integer >= 0, got ${value}`);
  }
  return value;
}
