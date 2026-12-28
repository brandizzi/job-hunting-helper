import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import type { User } from '../users/user.entity.ts';
import { ChangePasswordDto, LoginDto, SignUpDto, UserDto } from './auth.dto.ts';

function invalidFields(type: new () => object, values: object): string[] {
  return validateSync(plainToInstance(type, values)).map((e) => e.property);
}

describe('SignUpDto', () => {
  const valid = {
    token: 'token',
    email: 'ann@example.com',
    password: '10 letters',
  };

  it('accepts a password of 10 characters', () => {
    expect(invalidFields(SignUpDto, valid)).toEqual([]);
  });

  it('refuses a password of 9 characters', () => {
    expect(
      invalidFields(SignUpDto, { ...valid, password: '9 letters' }),
    ).toEqual(['password']);
  });

  it('refuses an invalid email, but not one with spaces around it', () => {
    expect(invalidFields(SignUpDto, { ...valid, email: 'ann' })).toEqual([
      'email',
    ]);
    expect(
      invalidFields(SignUpDto, { ...valid, email: ' ann@example.com ' }),
    ).toEqual([]);
  });

  it('does not change the password', () => {
    const password = ' spaces matter ';
    expect(plainToInstance(SignUpDto, { ...valid, password }).password).toBe(
      password,
    );
  });

  it('requires every field', () => {
    expect(invalidFields(SignUpDto, {})).toEqual([
      'token',
      'email',
      'password',
    ]);
  });
});

describe('LoginDto', () => {
  it('accepts a short password, which is only compared', () => {
    expect(
      invalidFields(LoginDto, { email: 'ann@example.com', password: 'short' }),
    ).toEqual([]);
  });

  it('refuses fields that are not text', () => {
    expect(invalidFields(LoginDto, { email: {}, password: ['a'] })).toEqual([
      'email',
      'password',
    ]);
  });
});

describe('ChangePasswordDto', () => {
  it('applies the minimum length only to the new password', () => {
    expect(
      invalidFields(ChangePasswordDto, {
        currentPassword: 'short',
        newPassword: 'short',
      }),
    ).toEqual(['newPassword']);
  });
});

describe('UserDto', () => {
  it('does not include the password hash', () => {
    const user = { id: 'id', email: 'ann@example.com', passwordHash: 'hash' };
    expect(JSON.parse(JSON.stringify(new UserDto(user as User)))).toEqual({
      id: 'id',
      email: 'ann@example.com',
    });
  });
});
