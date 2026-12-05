/**
 * The backend could not be reached: no network, the server is down, or it did not answer in time. The
 * request may be retried later; the device's own data is untouched.
 */
export class NetworkError extends Error {
  constructor(readonly reason: string) {
    super(`The backend could not be reached: ${reason}`);
    this.name = 'NetworkError';
  }
}
