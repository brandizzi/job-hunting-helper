import { AppError } from '../common/errors.ts';

/**
 * The email already has an account, or is not the invited one. The error does
 * not say which, to avoid revealing that an email is registered.
 */
export class EmailNotAcceptedError extends AppError {
  readonly code = 'email_not_accepted';

  constructor() {
    super("An account can't be created with this email");
  }
}

/** The same whether the email is unknown or the password is wrong. */
export class InvalidCredentialsError extends AppError {
  readonly code = 'invalid_credentials';

  constructor() {
    super('Wrong email or password');
  }
}

/** Too many failed logins: the next attempt has to wait. */
export class TooManyAttemptsError extends AppError {
  readonly code = 'too_many_attempts';

  constructor(readonly secondsToWait: number) {
    super(`Too many failed attempts. Try again in ${secondsToWait} seconds`);
  }
}
