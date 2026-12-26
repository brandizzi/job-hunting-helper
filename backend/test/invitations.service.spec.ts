import type { Repository } from 'typeorm';
import { NotFoundError } from '../src/common/errors.ts';
import { Invitation } from '../src/invitations/invitation.entity.ts';
import { InvalidInvitationError } from '../src/invitations/invitation.errors.ts';
import { InvitationsService } from '../src/invitations/invitations.service.ts';
import { User } from '../src/users/user.entity.ts';
import {
  type MigratedDatabase,
  startMigratedDatabase,
} from './test-database.ts';

describe('InvitationsService with PostgreSQL', () => {
  let database: MigratedDatabase | undefined;
  let invitations: Repository<Invitation>;
  let service: InvitationsService;
  let jane: string;
  let bob: string;

  beforeAll(async () => {
    database = await startMigratedDatabase();
    invitations = database.dataSource.getRepository(Invitation);
    service = new InvitationsService(invitations);
  });

  beforeEach(async () => {
    const { dataSource } = database!;
    await dataSource.query('TRUNCATE "user", applicant, invitation');
    const users = await dataSource.getRepository(User).save([
      { email: 'jane@example.com', passwordHash: 'hash' },
      { email: 'bob@example.com', passwordHash: 'hash' },
    ]);
    [jane, bob] = users.map((user) => user.id) as [string, string];
  });

  afterAll(async () => {
    await database?.stop();
  });

  async function createInvitation(createdById: string | null, email?: string) {
    const { invitation, token } = await service.create({
      createdById,
      email,
    });
    return { id: invitation.id, token };
  }

  it("lists only the user's own pending invitations, newest first", async () => {
    const older = await createInvitation(jane);
    const newer = await createInvitation(jane);
    const used = await createInvitation(jane);
    const expired = await createInvitation(jane);
    await createInvitation(bob);
    await createInvitation(null);
    await invitations.update(older.id, { createdAt: new Date('2026-01-01') });
    await invitations.update(used.id, { usedAt: new Date() });
    await invitations.update(expired.id, { expiresAt: new Date() });

    const pending = await service.listPending(jane);

    expect(pending.map(({ id }) => id)).toEqual([newer.id, older.id]);
  });

  it('revokes an invitation, so that its link stops working', async () => {
    const { id, token } = await createInvitation(jane);
    await expect(service.check(token)).resolves.toMatchObject({ id });

    await service.revoke(jane, id);

    await expect(service.check(token)).rejects.toThrow(InvalidInvitationError);
  });

  it("does not find another user's or the operator's invitation", async () => {
    const fromBob = await createInvitation(bob);
    const fromOperator = await createInvitation(null);

    for (const { id, token } of [fromBob, fromOperator]) {
      await expect(service.revoke(jane, id)).rejects.toThrow(NotFoundError);
      await expect(service.check(token)).resolves.toMatchObject({ id });
    }
  });

  it('does not revoke a used invitation', async () => {
    const { id } = await createInvitation(jane);
    await invitations.update(id, { usedAt: new Date() });

    await expect(service.revoke(jane, id)).rejects.toThrow(NotFoundError);
    await expect(invitations.existsBy({ id })).resolves.toBe(true);
  });

  describe('when the email was already invited', () => {
    async function isValid({ token }: { token: string }): Promise<boolean> {
      return service.check(token).then(
        () => true,
        () => false,
      );
    }

    it("replaces the user's earlier invitation, ignoring case", async () => {
      const earlier = await createInvitation(jane, 'ann@example.com');
      const later = await createInvitation(jane, 'Ann@Example.com');

      expect(await isValid(earlier)).toBe(false);
      expect(await isValid(later)).toBe(true);
      const pending = await service.listPending(jane);
      expect(pending.map(({ id }) => id)).toEqual([later.id]);
    });

    it("replaces the operator's earlier invitation", async () => {
      const earlier = await createInvitation(null, 'ann@example.com');
      const later = await createInvitation(null, 'ann@example.com');

      expect(await isValid(earlier)).toBe(false);
      expect(await isValid(later)).toBe(true);
    });

    it('keeps the invitations of other users and of the operator', async () => {
      const fromBob = await createInvitation(bob, 'ann@example.com');
      const fromOperator = await createInvitation(null, 'ann@example.com');
      await createInvitation(jane, 'ann@example.com');

      expect(await isValid(fromBob)).toBe(true);
      expect(await isValid(fromOperator)).toBe(true);
    });

    it('keeps invitations with another email or none', async () => {
      // "_" is a wildcard in some SQL comparisons, and must not be one here.
      const similar = await createInvitation(jane, 'annXlee@example.com');
      const withoutEmail = await createInvitation(jane);
      await createInvitation(jane, 'ann_lee@example.com');
      await createInvitation(jane);

      expect(await isValid(similar)).toBe(true);
      expect(await isValid(withoutEmail)).toBe(true);
    });

    it('keeps the earlier invitation if the new one cannot be saved', async () => {
      const { dataSource } = database!;
      const earlier = await createInvitation(jane, 'ann@example.com');
      // Makes only the insertion fail, after the earlier one was deleted.
      await dataSource.query(
        `ALTER TABLE invitation
         ADD CONSTRAINT refuse_new CHECK (email <> 'ANN@example.com')`,
      );
      try {
        await expect(createInvitation(jane, 'ANN@example.com')).rejects.toThrow(
          'refuse_new',
        );
      } finally {
        await dataSource.query(
          'ALTER TABLE invitation DROP CONSTRAINT refuse_new',
        );
      }

      expect(await isValid(earlier)).toBe(true);
    });

    it('keeps used invitations', async () => {
      const { id } = await createInvitation(jane, 'ann@example.com');
      await invitations.update(id, { usedAt: new Date() });
      await createInvitation(jane, 'ann@example.com');

      await expect(invitations.existsBy({ id })).resolves.toBe(true);
    });
  });
});
