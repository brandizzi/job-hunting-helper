import type { Repository } from 'typeorm';
import { hashPassword } from '../common/passwords.ts';
import type { User } from '../users/user.entity.ts';
import {
  InvalidCredentialsError,
  TooManyAttemptsError,
} from './auth.errors.ts';
import { LoginDelaysService } from './login-delays.service.ts';
import { LoginService } from './login.service.ts';

describe('LoginService', () => {
  let ann: User;

  beforeAll(async () => {
    ann = {
      email: 'ann@example.com',
      passwordHash: await hashPassword('correct horse'),
    } as User;
  });

  /** Finding users by email is tested with PostgreSQL. */
  function serviceFinding(user: User | null): LoginService {
    const users = { findOneBy: async () => user };
    return new LoginService(
      users as unknown as Repository<User>,
      new LoginDelaysService(),
    );
  }

  function login(service: LoginService, password: string, email = ann.email) {
    return service.login({ email, password, address: '192.0.2.1' });
  }

  it('returns the user when the password is right', async () => {
    const service = serviceFinding(ann);
    await expect(login(service, 'correct horse')).resolves.toBe(ann);
  });

  it('gives the same error for a wrong password and an unknown email', async () => {
    for (const service of [serviceFinding(ann), serviceFinding(null)]) {
      await expect(login(service, 'wrong horse')).rejects.toThrow(
        InvalidCredentialsError,
      );
    }
  });

  it('refuses the right password after too many failures', async () => {
    const service = serviceFinding(ann);
    for (let i = 0; i < 4; i += 1) {
      await expect(login(service, 'wrong horse')).rejects.toThrow(
        InvalidCredentialsError,
      );
    }
    await expect(login(service, 'correct horse')).rejects.toThrow(
      TooManyAttemptsError,
    );
  });

  it('takes similar time for a wrong password and an unknown email', async () => {
    async function medianTime(service: LoginService): Promise<number> {
      const times: number[] = [];
      for (let i = 0; i < 7; i += 1) {
        const start = performance.now();
        // A different email each time, so that no attempt has to wait.
        await login(service, 'wrong horse', `user${i}@example.com`).catch(
          () => {},
        );
        times.push(performance.now() - start);
      }
      return times.sort((a, b) => a - b)[3]!;
    }

    const wrongPassword = await medianTime(serviceFinding(ann));
    const unknownEmail = await medianTime(serviceFinding(null));

    // Without the extra work, an unknown email takes far less than 1%. The
    // wide margin keeps the test reliable on a busy machine.
    expect(unknownEmail).toBeGreaterThan(wrongPassword * 0.3);
  });
});
