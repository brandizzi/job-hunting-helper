import { AppError } from '../common/errors.ts';

/** The same for unknown, used, expired and revoked invitations. */
export class InvalidInvitationError extends AppError {
  readonly code = 'invalid_invitation';

  constructor() {
    super('This invitation is invalid, expired or already used');
  }
}
