/** The progress stored on the device cannot be read back: it is not JSON or does not match the game's format. */
export class CorruptProgressError extends Error {
  constructor(detail: string) {
    super(`Stored progress cannot be read: ${detail}`);
    this.name = 'CorruptProgressError';
  }
}
