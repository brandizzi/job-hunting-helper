import type { DataSource, Repository } from 'typeorm';
import {
  InvalidCredentialsError,
  TooManyAttemptsError,
} from '../src/auth/auth.errors.ts';
import { LoginDelaysService } from '../src/auth/login-delays.service.ts';
import { LoginService } from '../src/auth/login.service.ts';
import { PasswordService } from '../src/auth/password.service.ts';
import { Session } from '../src/auth/session.entity.ts';
import { hashPassword } from '../src/common/passwords.ts';
import { User } from '../src/users/user.entity.ts';
import {
  type MigratedDatabase,
  startMigratedDatabase,
} from './test-database.ts';

const OLD = 'correct horse';
const NEW = 'battery staple';
const ADDRESS = '192.0.2.1';

describe('PasswordService with PostgreSQL', () => {
  let database: MigratedDatabase | undefined;
  let dataSource: DataSource;
  let sessions: Repository<Session>;
  let logins: LoginService;
  let service: PasswordService;
  let ann: User;
  let bob: User;

  beforeAll(async () => {
    database = await startMigratedDatabase();
    dataSource = database.dataSource;
    sessions = dataSource.getRepository(Session);
  });

  beforeEach(async () => {
    await dataSource.query('TRUNCATE "user", applicant, invitation, session');
    const users = dataSource.getRepository(User);
    const passwordHash = await hashPassword(OLD);
    ann = await users.save({ email: 'ann@example.com', passwordHash });
    bob = await users.save({ email: 'bob@example.com', passwordHash });
    const expire = new Date(Date.now() + 60_000);
    await sessions.save([
      { sid: 'ann-laptop', sess: { userId: ann.id }, expire },
      { sid: 'ann-phone', sess: { userId: ann.id }, expire },
      { sid: 'bob', sess: { userId: bob.id }, expire },
      { sid: 'logged-out', sess: {}, expire },
    ]);
    const delays = new LoginDelaysService();
    logins = new LoginService(users, delays);
    service = new PasswordService(users, delays);
  });

  afterAll(async () => {
    await database?.stop();
  });

  function login(email: string, password: string): Promise<User> {
    return logins.login({ email, password, address: ADDRESS });
  }

  function changeAnnsPassword(): Promise<void> {
    return service.change({
      userId: ann.id,
      currentPassword: OLD,
      newPassword: NEW,
      address: ADDRESS,
    });
  }

  async function sessionIds(): Promise<string[]> {
    const found = await sessions.find({ order: { sid: 'ASC' } });
    return found.map(({ sid }) => sid);
  }

  it("replaces only that user's password", async () => {
    await changeAnnsPassword();

    await expect(login(ann.email, NEW)).resolves.toMatchObject({ id: ann.id });
    await expect(login(ann.email, OLD)).rejects.toThrow(
      InvalidCredentialsError,
    );
    await expect(login(bob.email, OLD)).resolves.toMatchObject({ id: bob.id });
  });

  it("ends all the user's sessions, and no others", async () => {
    await changeAnnsPassword();
    expect(await sessionIds()).toEqual(['bob', 'logged-out']);
  });

  it('keeps the old password if the sessions cannot be deleted', async () => {
    await dataSource.query(`
      CREATE FUNCTION refuse_delete() RETURNS trigger LANGUAGE plpgsql
      AS $$ BEGIN RAISE EXCEPTION 'refused'; END $$
    `);
    await dataSource.query(`
      CREATE TRIGGER refuse_delete BEFORE DELETE ON session
      FOR EACH ROW EXECUTE FUNCTION refuse_delete()
    `);
    try {
      await expect(changeAnnsPassword()).rejects.toThrow('refused');
    } finally {
      await dataSource.query('DROP FUNCTION refuse_delete CASCADE');
    }

    await expect(login(ann.email, OLD)).resolves.toMatchObject({ id: ann.id });
    expect(await sessionIds()).toHaveLength(4);
  });

  it('shares its delays with logins', async () => {
    for (let i = 0; i < 4; i += 1) {
      await expect(login(ann.email, 'wrong horse')).rejects.toThrow(
        InvalidCredentialsError,
      );
    }
    await expect(changeAnnsPassword()).rejects.toThrow(TooManyAttemptsError);
  });
});
