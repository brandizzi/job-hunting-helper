import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Trim } from '../common/trim.decorator.ts';
import type { Invitation } from './invitation.entity.ts';

export class CreateInvitationDto {
  /** When given, the account must be created with this email. */
  @Trim()
  @IsOptional()
  @IsEmail()
  email?: string | null;
}

export class CheckInvitationDto {
  @IsString()
  @IsNotEmpty()
  token!: string;
}

export class InvitationDto {
  readonly id: string;
  readonly email: string | null;
  readonly createdAt: Date;
  readonly expiresAt: Date;

  constructor(invitation: Invitation) {
    this.id = invitation.id;
    this.email = invitation.email;
    this.createdAt = invitation.createdAt;
    this.expiresAt = invitation.expiresAt;
  }
}

/** The only response with the link, which cannot be shown again. */
export class InvitationCreatedDto {
  readonly id: string;
  readonly email: string | null;
  readonly createdAt: Date;
  readonly expiresAt: Date;
  readonly link: string;

  constructor(invitation: Invitation, link: string) {
    this.id = invitation.id;
    this.email = invitation.email;
    this.createdAt = invitation.createdAt;
    this.expiresAt = invitation.expiresAt;
    this.link = link;
  }
}

/** What someone with the link may know about the invitation. */
export class InvitationCheckedDto {
  readonly email: string | null;

  constructor(invitation: Invitation) {
    this.email = invitation.email;
  }
}
