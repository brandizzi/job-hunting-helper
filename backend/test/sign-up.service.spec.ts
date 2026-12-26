import type { DataSource } from 'typeorm';
import { Applicant } from '../src/applicants/applicant.entity.ts';
import { EmailNotAcceptedError } from '../src/auth/auth.errors.ts';
import { SignUpService } from '../src/auth/sign-up.service.ts';
import { verifyPassword } from '../src/common/passwords.ts';
import { Invitation } from '../src/invitations/invitation.entity.ts';
import { InvalidInvitationError } from '../src/invitations/invitation.errors.ts';
import { InvitationsService } from '../src/invitations/invitations.service.ts';
import { User } from '../src/users/user.entity.ts';
import {
  type MigratedDatabase,
  startMigratedDatabase,
} from './test-database.ts';

const PASSWORD = 'correct horse';

describe('SignUpService with PostgreSQL', () => {
  let database: MigratedDatabase | undefined;
  let dataSource: DataSource;
  let invitations: InvitationsService;
  let service: SignUpService;

  beforeAll(async () => {
    database = await startMigratedDatabase();
    dataSource = database.dataSource;
    invitations = new InvitationsService(dataSource.getRepository(Invitation));
    service = new SignUpService(dataSource.getRepository(User), invitations);
  });

  beforeEach(async () => {
    await dataSource.query('TRUNCATE "user", applicant, invitation');
  });

  afterAll(async () => {
    await database?.stop();
  });

  async function invite(email?: string): Promise<string> {
    const { token } = await invitations.create({ createdById: null, email });
    return token;
  }

  function signUp(token: string, email: string): Promise<User> {
    return service.signUp({ token, email, password: PASSWORD });
  }

  async function countAccounts() {
    return {
      users: await dataSource.getRepository(User).count(),
      applicants: await dataSource.getRepository(Applicant).count(),
    };
  }

  it('creates a user with a hashed password and an empty applicant', async () => {
    const { id } = await signUp(await invite(), ' ann@example.com ');

    const user = await dataSource.getRepository(User).findOneByOrFail({ id });
    expect(user.email).toBe('ann@example.com');
    expect(await verifyPassword(user.passwordHash, PASSWORD)).toBe(true);
    const applicants = await dataSource.getRepository(Applicant).find();
    expect(applicants).toHaveLength(1);
    expect(applicants[0]).toMatchObject({
      userId: id,
      email: 'ann@example.com',
      name: null,
    });
  });

  it('accepts the invited email, ignoring case', async () => {
    const token = await invite('ann@example.com');
    await expect(signUp(token, 'Ann@Example.com')).resolves.toMatchObject({
      email: 'Ann@Example.com',
    });
  });

  it('uses an invitation only once', async () => {
    const token = await invite();
    await signUp(token, 'ann@example.com');

    await expect(signUp(token, 'bob@example.com')).rejects.toThrow(
      InvalidInvitationError,
    );
    expect(await countAccounts()).toEqual({ users: 1, applicants: 1 });
  });

  it('creates one account when a link is used twice at once', async () => {
    const token = await invite();

    const results = await Promise.allSettled([
      signUp(token, 'ann@example.com'),
      signUp(token, 'bob@example.com'),
    ]);

    const failures = results.filter((r) => r.status === 'rejected');
    expect(failures).toHaveLength(1);
    expect(failures[0]?.reason).toBeInstanceOf(InvalidInvitationError);
    expect(await countAccounts()).toEqual({ users: 1, applicants: 1 });
  });

  it('refuses a registered email, and keeps the invitation usable', async () => {
    await signUp(await invite(), 'ann@example.com');
    const token = await invite();

    await expect(signUp(token, 'ANN@example.com')).rejects.toThrow(
      EmailNotAcceptedError,
    );

    await expect(signUp(token, 'bob@example.com')).resolves.toBeDefined();
  });

  it('creates nothing if the applicant cannot be saved', async () => {
    const token = await invite();
    await dataSource.query(
      'ALTER TABLE applicant ADD CONSTRAINT refuse_new CHECK (false)',
    );
    try {
      await expect(signUp(token, 'ann@example.com')).rejects.toThrow(
        'refuse_new',
      );
    } finally {
      await dataSource.query(
        'ALTER TABLE applicant DROP CONSTRAINT refuse_new',
      );
    }

    expect(await countAccounts()).toEqual({ users: 0, applicants: 0 });
    await expect(invitations.check(token)).resolves.toBeDefined();
  });
});
