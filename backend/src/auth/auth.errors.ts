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

/** A wrong password, which counts towards the delays of TRD 5.2. */
export abstract class FailedGuessError extends AppError {}

/** The same whether the email is unknown or the password is wrong. */
export class InvalidCredentialsError extends FailedGuessError {
  readonly code = 'invalid_credentials';

  constructor() {
    super('Wrong email or password');
  }
}

/** The current password given to change it is wrong. */
export class WrongPasswordError extends FailedGuessError {
  readonly code = 'wrong_password';

  constructor() {
    super('Wrong password');
  }
}

/** Too many wrong passwords: the next attempt has to wait. */
export class TooManyAttemptsError extends AppError {
  readonly code = 'too_many_attempts';

  constructor(readonly secondsToWait: number) {
    super(`Too many failed attempts. Try again in ${secondsToWait} seconds`);
  }
}
