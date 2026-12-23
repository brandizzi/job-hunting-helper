import { DataSource } from 'typeorm';
import { databaseOptions } from '../src/database/database-options.ts';
import { startTestDatabase, type TestDatabase } from './test-database.ts';

const UNIQUE_VIOLATION = { driverError: { code: '23505' } };

describe('accounts schema', () => {
  let database: TestDatabase | undefined;
  let dataSource: DataSource;

  beforeAll(async () => {
    database = await startTestDatabase();
    dataSource = new DataSource(databaseOptions(database.url));
    await dataSource.initialize();
    await dataSource.runMigrations();
  });

  beforeEach(async () => {
    await dataSource.query('TRUNCATE "user", applicant, invitation, session');
  });

  afterAll(async () => {
    // Leaves a database from TEST_DATABASE_URL as empty as it was.
    if (dataSource?.isInitialized) {
      while (await hasMigrations()) await dataSource.undoLastMigration();
      await dataSource.destroy();
    }
    await database?.stop();
  });

  async function hasMigrations(): Promise<boolean> {
    const rows = await dataSource.query('SELECT 1 FROM migrations LIMIT 1');
    return rows.length > 0;
  }

  async function createUser(email: string): Promise<string> {
    const [user] = await dataSource.query(
      `INSERT INTO "user" (email, password_hash) VALUES ($1, 'hash') RETURNING id`,
      [email],
    );
    return user.id;
  }

  function createApplicant(userId: string) {
    return dataSource.query(
      `INSERT INTO applicant (user_id, email) VALUES ($1, 'cv@example.com')`,
      [userId],
    );
  }

  function createInvitation(createdBy: string | null, tokenHash: string) {
    return dataSource.query(
      `INSERT INTO invitation (created_by, token_hash, expires_at)
       VALUES ($1, $2, now() + interval '7 days')`,
      [createdBy, tokenHash],
    );
  }

  it('refuses two users whose emails differ only in case', async () => {
    await createUser('jane@example.com');
    await expect(createUser('Jane@Example.com')).rejects.toMatchObject(
      UNIQUE_VIOLATION,
    );
  });

  it('refuses a second applicant for the same user', async () => {
    const userId = await createUser('jane@example.com');
    await createApplicant(userId);
    await expect(createApplicant(userId)).rejects.toMatchObject(
      UNIQUE_VIOLATION,
    );
  });

  it('refuses two invitations with the same token', async () => {
    await createInvitation(null, 'same');
    await expect(createInvitation(null, 'same')).rejects.toMatchObject(
      UNIQUE_VIOLATION,
    );
  });

  it("deletes a user's applicant and invitations with the user", async () => {
    const userId = await createUser('jane@example.com');
    await createApplicant(userId);
    await createInvitation(userId, 'from-jane');
    await createInvitation(null, 'from-operator');

    await dataSource.query('DELETE FROM "user" WHERE id = $1', [userId]);

    expect(await dataSource.query('SELECT id FROM applicant')).toEqual([]);
    expect(await dataSource.query('SELECT token_hash FROM invitation')).toEqual(
      [{ token_hash: 'from-operator' }],
    );
  });

  it('can be reverted and applied again', async () => {
    await dataSource.undoLastMigration();
    const [{ table }] = await dataSource.query(
      `SELECT to_regclass('"user"') AS table`,
    );
    expect(table).toBeNull();

    await expect(dataSource.runMigrations()).resolves.toHaveLength(1);
  });
});
