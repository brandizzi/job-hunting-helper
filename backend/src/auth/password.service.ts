import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type EntityManager, Repository } from 'typeorm';
import { NotFoundError } from '../common/errors.ts';
import { hashPassword, verifyPassword } from '../common/passwords.ts';
import { User } from '../users/user.entity.ts';
import { WrongPasswordError } from './auth.errors.ts';
import { LoginDelaysService } from './login-delays.service.ts';
import { Session } from './session.entity.ts';

export interface PasswordChange {
  userId: string;
  currentPassword: string;
  newPassword: string;
  /** The IP address the request comes from. */
  address: string;
}

@Injectable()
export class PasswordService {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
    private readonly delays: LoginDelaysService,
  ) {}

  /**
   * Changes a user's password and ends all their sessions, including the one
   * making the request. Failures count towards the same delays as logins.
   */
  async change(change: PasswordChange): Promise<void> {
    const { userId, currentPassword, newPassword, address } = change;
    const user = await this.users.findOneBy({ id: userId });
    if (!user) {
      throw new NotFoundError();
    }
    await this.delays.run({ email: user.email, address }, () =>
      throwErrorIfInvalidPassword(user, currentPassword),
    );
    // Hashing is slow on purpose, so it happens before the transaction.
    const passwordHash = await hashPassword(newPassword);

    await this.users.manager.transaction((manager) =>
      updatePasswordAndDeleteSessions(manager, userId, passwordHash),
    );
  }
}

async function throwErrorIfInvalidPassword(
  user: User,
  password: string,
): Promise<void> {
  if (!(await verifyPassword(user.passwordHash, password))) {
    throw new WrongPasswordError();
  }
}

/** Outside the class so that it can only use the transaction's manager. */
async function updatePasswordAndDeleteSessions(
  manager: EntityManager,
  userId: string,
  passwordHash: string,
): Promise<void> {
  await manager.getRepository(User).update(userId, { passwordHash });
  await manager
    .getRepository(Session)
    .createQueryBuilder()
    .delete()
    .where(`sess ->> 'userId' = :userId`, { userId })
    .execute();
}
