import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, MoreThan, Raw, Repository } from 'typeorm';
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
  create(values: NewInvitation): Promise<CreatedInvitation> {
    const { createdById } = values;
    const email = values.email?.trim() || null;
    const token = generateToken();

    return this.invitations.manager.transaction(async (manager) => {
      const invitations = manager.getRepository(Invitation);
      if (email !== null) {
        await invitations.delete({
          createdById: createdById ?? IsNull(),
          email: Raw((column) => `lower(${column}) = lower(:email)`, { email }),
          usedAt: IsNull(),
        });
      }
      const invitation = await invitations.save(
        invitations.create({
          createdById,
          email,
          tokenHash: hashToken(token),
          expiresAt: new Date(Date.now() + VALIDITY_MS),
        }),
      );
      return { invitation, token };
    });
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
