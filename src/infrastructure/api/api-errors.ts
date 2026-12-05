/**
 * The API answered with its error body (`{ error: { code, message } }`) and no port error describes it.
 * The gateways turn the codes the app must react to into port errors (see `application/ports/out`).
 */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** The API answered with a body that is not what its contract says (not JSON, or another shape). */
export class UnexpectedResponseError extends Error {
  constructor(
    readonly status: number,
    detail: string,
  ) {
    super(`Unexpected response from the API (HTTP ${status}): ${detail}`);
    this.name = 'UnexpectedResponseError';
  }
}
