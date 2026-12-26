import type { Invitation } from './invitation.entity.ts';
import { isValidInvitation } from './is-valid-invitation.ts';

describe('isValidInvitation', () => {
  const now = new Date('2026-12-26T12:00:00.000Z');
  const later = new Date('2026-12-26T12:00:00.001Z');
  const earlier = new Date('2026-12-26T11:59:59.999Z');

  function invitation(values: Partial<Invitation>): Invitation {
    return { usedAt: null, expiresAt: later, ...values } as Invitation;
  }

  it('accepts an unused invitation that has not expired', () => {
    expect(isValidInvitation(invitation({}), now)).toBe(true);
  });

  it('refuses a missing invitation', () => {
    expect(isValidInvitation(null, now)).toBe(false);
  });

  it('refuses a used invitation', () => {
    expect(isValidInvitation(invitation({ usedAt: earlier }), now)).toBe(false);
  });

  it('refuses an expired invitation', () => {
    expect(isValidInvitation(invitation({ expiresAt: earlier }), now)).toBe(
      false,
    );
  });

  it('refuses an invitation at the exact moment it expires', () => {
    expect(isValidInvitation(invitation({ expiresAt: now }), now)).toBe(false);
  });

  it('compares with the current time by default', () => {
    const minute = 60_000;
    const past = new Date(Date.now() - minute);
    const future = new Date(Date.now() + minute);

    expect(isValidInvitation(invitation({ expiresAt: past }))).toBe(false);
    expect(isValidInvitation(invitation({ expiresAt: future }))).toBe(true);
  });
});
