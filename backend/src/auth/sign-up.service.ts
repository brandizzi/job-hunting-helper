import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type EntityManager, IsNull, Repository } from 'typeorm';
import { Applicant } from '../applicants/applicant.entity.ts';
import { isUniqueViolation } from '../common/is-unique-violation.ts';
import { hashPassword } from '../common/passwords.ts';
import { Invitation } from '../invitations/invitation.entity.ts';
import { InvalidInvitationError } from '../invitations/invitation.errors.ts';
import { InvitationsService } from '../invitations/invitations.service.ts';
import { User } from '../users/user.entity.ts';
import { EmailNotAcceptedError } from './auth.errors.ts';

export interface SignUp {
  /** The secret part of the invitation link. */
  token: string;
  email: string;
  password: string;
}

@Injectable()
export class SignUpService {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
    private readonly invitations: InvitationsService,
  ) {}

  /** Creates a user and their empty applicant from an invitation. */
  async signUp({ token, email, password }: SignUp): Promise<User> {
    const invitation = await this.invitations.check(token);
    const trimmedEmail = email.trim();
    if (!isEmailAllowed(invitation, trimmedEmail)) {
      throw new EmailNotAcceptedError();
    }
    // Hashing is slow on purpose, so it happens before the transaction.
    const passwordHash = await hashPassword(password);

    return this.users.manager.transaction((manager) =>
      useInvitationAndCreateAccount(
        manager,
        invitation.id,
        trimmedEmail,
        passwordHash,
      ),
    );
  }
}

// These functions are outside the class so that they can only use the manager
// they are given, which belongs to the transaction.

async function useInvitationAndCreateAccount(
  manager: EntityManager,
  invitationId: string,
  email: string,
  passwordHash: string,
): Promise<User> {
  await useInvitation(manager, invitationId);
  const user = await createUser(manager, email, passwordHash);
  await createApplicant(manager, user);
  return user;
}

/** Fails if someone else used or revoked the invitation in the meantime. */
async function useInvitation(
  manager: EntityManager,
  id: string,
): Promise<void> {
  const { affected } = await manager
    .getRepository(Invitation)
    .update({ id, usedAt: IsNull() }, { usedAt: new Date() });
  if (!affected) {
    throw new InvalidInvitationError();
  }
}

async function createUser(
  manager: EntityManager,
  email: string,
  passwordHash: string,
): Promise<User> {
  const users = manager.getRepository(User);
  try {
    return await users.save(users.create({ email, passwordHash }));
  } catch (error) {
    if (isUniqueViolation(error, 'user_email_key')) {
      throw new EmailNotAcceptedError();
    }
    throw error;
  }
}

/** The contact email starts as the login email (PRD 7.2). */
async function createApplicant(
  manager: EntityManager,
  user: User,
): Promise<void> {
  const applicants = manager.getRepository(Applicant);
  await applicants.save(
    applicants.create({ userId: user.id, email: user.email }),
  );
}

function isEmailAllowed(invitation: Invitation, email: string): boolean {
  if (invitation.email === null) {
    return true;
  }
  return invitation.email.toLowerCase() === email.toLowerCase();
}
