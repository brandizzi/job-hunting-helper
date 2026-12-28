import type { Repository } from 'typeorm';
import { hashPassword } from '../common/passwords.ts';
import type { User } from '../users/user.entity.ts';
import { InvalidCredentialsError } from './auth.errors.ts';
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
    return new LoginService(users as unknown as Repository<User>);
  }

  it('returns the user when the password is right', async () => {
    const service = serviceFinding(ann);
    await expect(service.verify(ann.email, 'correct horse')).resolves.toBe(ann);
  });

  it('gives the same error for a wrong password and an unknown email', async () => {
    for (const service of [serviceFinding(ann), serviceFinding(null)]) {
      await expect(service.verify(ann.email, 'wrong horse')).rejects.toThrow(
        InvalidCredentialsError,
      );
    }
  });

  it('takes similar time for a wrong password and an unknown email', async () => {
    async function medianTime(service: LoginService): Promise<number> {
      const times: number[] = [];
      for (let i = 0; i < 7; i += 1) {
        const start = performance.now();
        await service.verify(ann.email, 'wrong horse').catch(() => {});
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
