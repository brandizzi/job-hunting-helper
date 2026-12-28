import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import {
  InvalidCredentialsError,
  TooManyAttemptsError,
  WrongPasswordError,
} from '../auth/auth.errors.ts';
import { InvalidInvitationError } from '../invitations/invitation.errors.ts';
import { errorResponse } from './error-response.ts';
import { NotFoundError } from './errors.ts';
import { InvalidFieldsException } from './http-errors.ts';

describe('errorResponse', () => {
  it.each([
    [new NotFoundError(), 404, 'not_found'],
    [new InvalidCredentialsError(), 401, 'invalid_credentials'],
    // Not 401, which would send a logged-in user to the login page.
    [new WrongPasswordError(), 400, 'wrong_password'],
    [new InvalidInvitationError(), 400, 'invalid_invitation'],
    [new UnauthorizedException(), 401, 'unauthorized'],
    [new ForbiddenException(), 403, 'forbidden'],
  ])('gives %s its status and code', (error, status, code) => {
    expect(errorResponse(error)).toMatchObject({ status, body: { code } });
  });

  it('tells how long to wait after too many attempts', () => {
    expect(errorResponse(new TooManyAttemptsError(8))).toMatchObject({
      status: 429,
      headers: { 'Retry-After': '8' },
      body: { code: 'too_many_attempts' },
    });
  });

  it('gives the messages of each invalid field, at any depth', () => {
    const error = new InvalidFieldsException([
      { property: 'email', constraints: { isEmail: 'not an email' } },
      {
        property: 'links',
        children: [
          {
            property: '0',
            children: [
              { property: 'url', constraints: { isUrl: 'not a URL' } },
            ],
          },
        ],
      },
    ]);
    expect(errorResponse(error)).toEqual({
      status: 400,
      headers: {},
      body: {
        code: 'invalid_fields',
        message: 'Some fields are invalid',
        fields: { email: ['not an email'], 'links.0.url': ['not a URL'] },
      },
    });
  });

  it('keeps the status of errors from Express', () => {
    const error = Object.assign(new Error('details'), { status: 413 });
    expect(errorResponse(error)).toMatchObject({
      status: 413,
      body: { message: expect.not.stringContaining('details') },
    });
  });

  it.each([new Error('secret'), 'secret', null, undefined, { status: 1 }])(
    'reveals nothing about an unexpected error',
    (error) => {
      expect(errorResponse(error)).toEqual({
        status: 500,
        headers: {},
        body: {
          code: 'internal_server_error',
          message: 'Internal Server Error',
        },
      });
    },
  );
});
