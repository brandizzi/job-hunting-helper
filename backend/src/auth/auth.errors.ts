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
