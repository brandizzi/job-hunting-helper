import type { Repository } from 'typeorm';
import { NotFoundError } from '../common/errors.ts';
import { hashPassword } from '../common/passwords.ts';
import type { User } from '../users/user.entity.ts';
import { TooManyAttemptsError, WrongPasswordError } from './auth.errors.ts';
import { LoginDelaysService } from './login-delays.service.ts';
import { PasswordService } from './password.service.ts';

/** Saving the password and ending sessions is tested with PostgreSQL. */
describe('PasswordService', () => {
  let ann: User;
  let transactions: number;

  beforeAll(async () => {
    ann = {
      id: 'ann',
      email: 'ann@example.com',
      passwordHash: await hashPassword('correct horse'),
    } as User;
  });

  beforeEach(() => {
    transactions = 0;
  });

  function serviceFinding(user: User | null): PasswordService {
    const users = {
      findOneBy: async () => user,
      manager: {
        transaction: async () => {
          transactions += 1;
        },
      },
    };
    return new PasswordService(
      users as unknown as Repository<User>,
      new LoginDelaysService(),
    );
  }

  function change(service: PasswordService, currentPassword: string) {
    return service.change({
      userId: 'ann',
      currentPassword,
      newPassword: 'battery staple',
      address: '192.0.2.1',
    });
  }

  it('saves the change when the current password is right', async () => {
    await change(serviceFinding(ann), 'correct horse');
    expect(transactions).toBe(1);
  });

  it('changes nothing when the current password is wrong', async () => {
    await expect(change(serviceFinding(ann), 'wrong horse')).rejects.toThrow(
      WrongPasswordError,
    );
    expect(transactions).toBe(0);
  });

  it('refuses the right password after too many failures', async () => {
    const service = serviceFinding(ann);
    for (let i = 0; i < 4; i += 1) {
      await expect(change(service, 'wrong horse')).rejects.toThrow(
        WrongPasswordError,
      );
    }
    await expect(change(service, 'correct horse')).rejects.toThrow(
      TooManyAttemptsError,
    );
    expect(transactions).toBe(0);
  });

  it('does not find a user that no longer exists', async () => {
    await expect(change(serviceFinding(null), 'correct horse')).rejects.toThrow(
      NotFoundError,
    );
  });
});
