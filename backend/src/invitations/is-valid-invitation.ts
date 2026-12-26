import type { Invitation } from './invitation.entity.ts';

/** Whether an account can be created from the invitation, if there is one. */
export function isValidInvitation(
  invitation: Invitation | null,
  now: Date = new Date(),
): invitation is Invitation {
  if (invitation === null) {
    return false;
  }
  if (invitation.usedAt !== null) {
    return false;
  }
  if (invitation.expiresAt.getTime() <= now.getTime()) {
    return false;
  }
  return true;
}
