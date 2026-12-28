import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import type { Invitation } from './invitation.entity.ts';
import {
  InvitationCreatedDto,
  CreateInvitationDto,
  InvitationDto,
  InvitationCheckedDto,
} from './invitations.dto.ts';

describe('CreateInvitationDto', () => {
  function isValid(values: object): boolean {
    const dto = plainToInstance(CreateInvitationDto, values);
    return validateSync(dto).length === 0;
  }

  it('accepts an invitation with or without an email', () => {
    expect(isValid({})).toBe(true);
    expect(isValid({ email: null })).toBe(true);
    expect(isValid({ email: ' ann@example.com ' })).toBe(true);
  });

  it('refuses an invalid email', () => {
    expect(isValid({ email: 'ann' })).toBe(false);
  });
});

describe('invitation responses', () => {
  const invitation = {
    id: 'id',
    createdById: 'jane',
    email: 'ann@example.com',
    tokenHash: 'hash',
    createdAt: new Date('2026-12-28T12:00:00Z'),
    expiresAt: new Date('2027-01-04T12:00:00Z'),
    usedAt: null,
  } as Invitation;
  const listed = {
    id: 'id',
    email: 'ann@example.com',
    createdAt: invitation.createdAt,
    expiresAt: invitation.expiresAt,
  };

  it('never include the hash of the token', () => {
    expect({ ...new InvitationDto(invitation) }).toEqual(listed);
    expect({ ...new InvitationCreatedDto(invitation, 'link') }).toEqual({
      ...listed,
      link: 'link',
    });
  });

  it('tell someone with the link only the invited email', () => {
    expect({ ...new InvitationCheckedDto(invitation) }).toEqual({
      email: 'ann@example.com',
    });
  });
});
