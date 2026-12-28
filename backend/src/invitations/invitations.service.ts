import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, MoreThan, Repository } from 'typeorm';
import { equalsIgnoringCase } from '../common/equals-ignoring-case.ts';
import { NotFoundError } from '../common/errors.ts';
import { generateToken, hashToken } from '../common/tokens.ts';
import { Invitation } from './invitation.entity.ts';
import { InvalidInvitationError } from './invitation.errors.ts';
import { isValidInvitation } from './is-valid-invitation.ts';

const VALIDITY_MS = 7 * 24 * 60 * 60 * 1000;

export interface NewInvitation {
  /** Null when the operator creates the invitation. */
  createdById: string | null;
  /** When given, the account must be created with this email. */
  email?: string | null;
}

export interface CreatedInvitation {
  invitation: Invitation;
  /** Available only now: the database keeps just its hash. */
  token: string;
}

@Injectable()
export class InvitationsService {
  constructor(
    @InjectRepository(Invitation)
    private readonly invitations: Repository<Invitation>,
  ) {}

  /**
   * Creates an invitation. One with an email replaces the earlier unused
   * invitations that the same user sent to that email.
   */
  async create(values: NewInvitation): Promise<CreatedInvitation> {
    const token = generateToken();
    const invitation = await this.invitations.manager.transaction((manager) =>
      createInvitationAndReplaceEarlierIfExists(
        manager.getRepository(Invitation),
        {
          createdById: values.createdById,
          email: values.email?.trim() || null,
          tokenHash: hashToken(token),
          expiresAt: new Date(Date.now() + VALIDITY_MS),
        },
      ),
    );
    return { invitation, token };
  }

  /** Finds the invitation of a link, if an account can be created from it. */
  async check(token: string): Promise<Invitation> {
    const invitation = await this.invitations.findOneBy({
      tokenHash: hashToken(token),
    });
    if (!isValidInvitation(invitation)) {
      throw new InvalidInvitationError();
    }
    return invitation;
  }

  /** The user's invitations that can still be used, newest first. */
  listPending(createdById: string): Promise<Invitation[]> {
    return this.invitations.find({
      where: {
        createdById,
        usedAt: IsNull(),
        expiresAt: MoreThan(new Date()),
      },
      order: { createdAt: 'DESC' },
    });
  }

  /** Deletes an invitation of the user, unless it was already used. */
  async revoke(createdById: string, id: string): Promise<void> {
    const { affected } = await this.invitations.delete({
      id,
      createdById,
      usedAt: IsNull(),
    });
    if (!affected) {
      throw new NotFoundError();
    }
  }
}

/**
 * Saves an invitation in place of the user's unused ones to the same email.
 * It is outside the class so that it can only use the repository it is given,
 * which belongs to the transaction.
 */
async function createInvitationAndReplaceEarlierIfExists(
  invitations: Repository<Invitation>,
  values: Pick<Invitation, 'createdById' | 'email' | 'tokenHash' | 'expiresAt'>,
): Promise<Invitation> {
  const { createdById, email } = values;
  if (email !== null) {
    await invitations.delete({
      createdById: createdById ?? IsNull(),
      email: equalsIgnoringCase(email),
      usedAt: IsNull(),
    });
  }
  return invitations.save(invitations.create(values));
}
