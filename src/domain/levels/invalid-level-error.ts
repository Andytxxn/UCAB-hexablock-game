/** A level whose configuration breaks one of its invariants. It names the level and the broken rule. */
export class InvalidLevelError extends Error {
  constructor(levelId: string, reason: string) {
    super(`Level "${levelId}" is not valid: ${reason}`);
    this.name = 'InvalidLevelError';
  }
}
