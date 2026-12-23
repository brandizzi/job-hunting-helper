import type { DataSource } from 'typeorm';
import { Applicant } from '../src/applicants/applicant.entity.ts';
import { Invitation } from '../src/invitations/invitation.entity.ts';
import { User } from '../src/users/user.entity.ts';
import {
  startMigratedDatabase,
  type MigratedDatabase,
} from './test-database.ts';

describe('entities', () => {
  let database: MigratedDatabase | undefined;
  let dataSource: DataSource;

  beforeAll(async () => {
    database = await startMigratedDatabase();
    dataSource = database.dataSource;
  });

  beforeEach(async () => {
    await dataSource.query('TRUNCATE "user", applicant, invitation');
  });

  afterAll(async () => {
    await database?.stop();
  });

  function saveUser(): Promise<User> {
    const users = dataSource.getRepository(User);
    return users.save(
      users.create({ email: 'jane@example.com', passwordHash: 'hash' }),
    );
  }

  it('match the schema created by the migrations', async () => {
    // The statements "synchronize" would run to make the schema match.
    const changes = await dataSource.driver.createSchemaBuilder().log();
    expect(changes.upQueries.map(({ query }) => query)).toEqual([]);
  });

  it('use random UUIDs without a PostgreSQL extension', async () => {
    const extensions = await dataSource.query(
      `SELECT extname FROM pg_extension WHERE extname IN ('uuid-ossp', 'pgcrypto')`,
    );
    expect(extensions).toEqual([]);
  });

  it('save and load an applicant with its user', async () => {
    const user = await saveUser();
    const applicants = dataSource.getRepository(Applicant);
    const { id } = await applicants.save(
      applicants.create({ userId: user.id, email: 'cv@example.com' }),
    );

    const applicant = await applicants.findOneOrFail({
      where: { id },
      relations: { user: true },
    });

    expect(applicant).toMatchObject({
      userId: user.id,
      name: null,
      email: 'cv@example.com',
      description: null,
      user: { email: 'jane@example.com', passwordHash: 'hash' },
    });
    expect(applicant.createdAt).toBeInstanceOf(Date);
  });

  it('save and load invitations from a user and from the operator', async () => {
    const user = await saveUser();
    const invitations = dataSource.getRepository(Invitation);
    const expiresAt = new Date('2027-01-01T12:00:00Z');
    await invitations.save([
      invitations.create({
        createdById: user.id,
        tokenHash: 'from-jane',
        expiresAt,
      }),
      invitations.create({ tokenHash: 'from-operator', expiresAt }),
    ]);

    const fromJane = await invitations.findOneByOrFail({
      createdById: user.id,
    });
    expect(fromJane).toMatchObject({
      tokenHash: 'from-jane',
      email: null,
      expiresAt,
      usedAt: null,
    });
    const fromOperator = await invitations.findOneByOrFail({
      tokenHash: 'from-operator',
    });
    expect(fromOperator.createdById).toBeNull();
  });
});
