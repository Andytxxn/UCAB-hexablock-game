export class ProgressMismatchError extends Error {
  constructor(expected: string, actual: string) {
    super(`Cannot merge progress of "${actual}" into progress of "${expected}"`);
    this.name = 'ProgressMismatchError';
  }
}
