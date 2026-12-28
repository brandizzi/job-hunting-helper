import { InvalidCredentialsError } from '../src/auth/auth.errors.ts';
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
    service = new LoginService(users);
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

  it('finds the user by email, ignoring case and surrounding spaces', async () => {
    await expect(
      service.verify(' ann@EXAMPLE.com ', "ann's password"),
    ).resolves.toMatchObject({ email: 'Ann@example.com' });
  });

  it("refuses another user's password", async () => {
    await expect(
      service.verify('ann@example.com', "bob's password"),
    ).rejects.toThrow(InvalidCredentialsError);
  });

  it('refuses an unknown email', async () => {
    await expect(
      service.verify('eve@example.com', "ann's password"),
    ).rejects.toThrow(InvalidCredentialsError);
  });
});
