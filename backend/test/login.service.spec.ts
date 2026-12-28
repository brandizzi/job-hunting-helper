import { InvalidCredentialsError } from '../src/auth/auth.errors.ts';
import { LoginDelaysService } from '../src/auth/login-delays.service.ts';
import { LoginService } from '../src/auth/login.service.ts';
import { hashPassword } from '../src/common/passwords.ts';
import { User } from '../src/users/user.entity.ts';
import {
  type MigratedDatabase,
  startMigratedDatabase,
} from './test-database.ts';

describe('LoginService with PostgreSQL', () => {
  let database: MigratedDatabase | undefined;
  let service: LoginService;

  beforeAll(async () => {
    database = await startMigratedDatabase();
    const users = database.dataSource.getRepository(User);
    service = new LoginService(users, new LoginDelaysService());
    await users.save([
      {
        email: 'Ann@example.com',
        passwordHash: await hashPassword("ann's password"),
      },
      {
        email: 'bob@example.com',
        passwordHash: await hashPassword("bob's password"),
      },
    ]);
  });

  afterAll(async () => {
    await database?.stop();
  });

  function login(email: string, password: string): Promise<User> {
    return service.login({ email, password, address: '192.0.2.1' });
  }

  it('finds the user by email, ignoring case and surrounding spaces', async () => {
    await expect(
      login(' ann@EXAMPLE.com ', "ann's password"),
    ).resolves.toMatchObject({ email: 'Ann@example.com' });
  });

  it("refuses another user's password", async () => {
    await expect(login('ann@example.com', "bob's password")).rejects.toThrow(
      InvalidCredentialsError,
    );
  });

  it('refuses an unknown email', async () => {
    await expect(login('eve@example.com', "ann's password")).rejects.toThrow(
      InvalidCredentialsError,
    );
  });
});
