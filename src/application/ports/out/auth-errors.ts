/** Login rejected: no account with that email, or the password does not match. */
export class InvalidCredentialsError extends Error {
  constructor() {
    super('Invalid email or password');
    this.name = 'InvalidCredentialsError';
  }
}

/** Registration rejected: the email or the username is already taken. */
export class AccountAlreadyExistsError extends Error {
  constructor() {
    super('An account with that email or username already exists');
    this.name = 'AccountAlreadyExistsError';
  }
}

/** The backend rejected the session's token (missing, malformed or expired): the user must sign in again. */
export class SessionExpiredError extends Error {
  constructor() {
    super('The session has expired; sign in again');
    this.name = 'SessionExpiredError';
  }
}

/** Registration rejected: a field breaks its rules (username, email or password). Carries the backend's reason. */
export class InvalidAccountDataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidAccountDataError';
  }
}
