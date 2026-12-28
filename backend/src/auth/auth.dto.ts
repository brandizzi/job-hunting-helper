import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { Trim } from '../common/trim.decorator.ts';
import type { User } from '../users/user.entity.ts';

/** The only rule for passwords (PRD 7.1). */
const MIN_PASSWORD_LENGTH = 10;

export class SignUpDto {
  @IsString()
  @IsNotEmpty()
  token!: string;

  @Trim()
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(MIN_PASSWORD_LENGTH)
  password!: string;
}

/** Existing passwords are compared, not checked against the current rules. */
export class LoginDto {
  @Trim()
  @IsEmail()
  email!: string;

  @IsString()
  @IsNotEmpty()
  password!: string;
}

export class ChangePasswordDto {
  @IsString()
  @IsNotEmpty()
  currentPassword!: string;

  @IsString()
  @MinLength(MIN_PASSWORD_LENGTH)
  newPassword!: string;
}

/** What the API tells about a user. */
export class UserDto {
  readonly id: string;
  readonly email: string;

  constructor(user: User) {
    this.id = user.id;
    this.email = user.email;
  }
}
