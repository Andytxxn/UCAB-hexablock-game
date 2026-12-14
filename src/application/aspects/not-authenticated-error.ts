/** A use case that needs a signed-in user was called with no active session. */
export class NotAuthenticatedError extends Error {
  constructor() {
    super('An active session is required');
    this.name = 'NotAuthenticatedError';
  }
}
