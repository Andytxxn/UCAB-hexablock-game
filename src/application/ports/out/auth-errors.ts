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
