import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { equalsIgnoringCase } from '../common/equals-ignoring-case.ts';
import { hashPassword, verifyPassword } from '../common/passwords.ts';
import { generateToken } from '../common/tokens.ts';
import { User } from '../users/user.entity.ts';
import { InvalidCredentialsError } from './auth.errors.ts';
import {
  LoginDelaysService,
  type LoginSource,
} from './login-delays.service.ts';

export interface Login extends LoginSource {
  password: string;
}

@Injectable()
export class LoginService {
  /** Matches no known password. See `verify`. */
  private readonly unusedHash = hashPassword(generateToken());

  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
    private readonly delays: LoginDelaysService,
  ) {}

  /**
   * Finds the user with this email and password. After several failures, the
   * next attempts have to wait.
   */
  login({ email, password, address }: Login): Promise<User> {
    return this.delays.run({ email, address }, () =>
      this.verify(email, password),
    );
  }

  private async verify(email: string, password: string): Promise<User> {
    const user = await this.users.findOneBy({
      email: equalsIgnoringCase(email.trim()),
    });
    // Without a user, a password is verified all the same. Otherwise, the
    // quicker answer would reveal that the email is not registered.
    const passwordHash = user?.passwordHash ?? (await this.unusedHash);
    const isCorrect = await verifyPassword(passwordHash, password);
    if (!user || !isCorrect) {
      throw new InvalidCredentialsError();
    }
    return user;
  }
}
