import type { Repository } from 'typeorm';
import { hashToken } from '../common/tokens.ts';
import type { Invitation } from './invitation.entity.ts';
import { InvalidInvitationError } from './invitation.errors.ts';
import { InvitationsService } from './invitations.service.ts';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Keeps invitations in an array instead of the database. */
class FakeRepository {
  readonly saved: Invitation[] = [];

  readonly manager = {
    transaction: <T>(
      work: (manager: { getRepository: () => FakeRepository }) => Promise<T>,
    ) => work({ getRepository: () => this }),
  };

  create(values: Partial<Invitation>): Invitation {
    return { usedAt: null, ...values } as Invitation;
  }

  async save(invitation: Invitation): Promise<Invitation> {
    this.saved.push(invitation);
    return invitation;
  }

  /** Replacing invitations is tested with PostgreSQL. */
  async delete(): Promise<void> {}

  async findOneBy({ tokenHash }: { tokenHash: string }) {
    return this.saved.find((i) => i.tokenHash === tokenHash) ?? null;
  }
}

describe('InvitationsService', () => {
  let repository: FakeRepository;
  let service: InvitationsService;

  beforeEach(() => {
    repository = new FakeRepository();
    service = new InvitationsService(
      repository as unknown as Repository<Invitation>,
    );
  });

  describe('create', () => {
    it('stores only the hash of the token', async () => {
      const { token } = await service.create({ createdById: 'jane' });

      expect(repository.saved).toHaveLength(1);
      expect(repository.saved[0]?.tokenHash).toBe(hashToken(token));
      expect(JSON.stringify(repository.saved)).not.toContain(token);
    });

    it('expires after 7 days', async () => {
      const before = Date.now();
      const { invitation } = await service.create({ createdById: 'jane' });
      const after = Date.now();

      const expiresAt = invitation.expiresAt.getTime();
      expect(expiresAt).toBeGreaterThanOrEqual(before + 7 * DAY_MS);
      expect(expiresAt).toBeLessThanOrEqual(after + 7 * DAY_MS);
    });

    it('trims the email, and treats an empty one as absent', async () => {
      const given = await service.create({
        createdById: null,
        email: ' bob@example.com ',
      });
      const empty = await service.create({ createdById: null, email: ' ' });

      expect(given.invitation.email).toBe('bob@example.com');
      expect(empty.invitation.email).toBeNull();
    });
  });

  describe('check', () => {
    it('returns the invitation of a valid token', async () => {
      const { invitation, token } = await service.create({
        createdById: 'jane',
      });
      await expect(service.check(token)).resolves.toBe(invitation);
    });

    it('refuses an unknown token', async () => {
      await expect(service.check('unknown')).rejects.toThrow(
        InvalidInvitationError,
      );
    });

    it('refuses a used invitation', async () => {
      const { invitation, token } = await service.create({
        createdById: 'jane',
      });
      invitation.usedAt = new Date();
      await expect(service.check(token)).rejects.toThrow(
        InvalidInvitationError,
      );
    });

    it('refuses an expired invitation', async () => {
      const { invitation, token } = await service.create({
        createdById: 'jane',
      });
      invitation.expiresAt = new Date(Date.now() - 1);
      await expect(service.check(token)).rejects.toThrow(
        InvalidInvitationError,
      );
    });
  });
});
