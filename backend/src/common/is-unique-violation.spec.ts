import { QueryFailedError } from 'typeorm';
import { isUniqueViolation } from './is-unique-violation.ts';

function queryError(code: string, constraint?: string): QueryFailedError {
  const driverError = Object.assign(new Error('failed'), { code, constraint });
  return new QueryFailedError('INSERT', [], driverError);
}

describe('isUniqueViolation', () => {
  it('accepts a violation of the given index', () => {
    const error = queryError('23505', 'user_email_key');
    expect(isUniqueViolation(error, 'user_email_key')).toBe(true);
  });

  it('refuses a violation of another index', () => {
    const error = queryError('23505', 'applicant_user_id_key');
    expect(isUniqueViolation(error, 'user_email_key')).toBe(false);
  });

  it('refuses another database error', () => {
    const error = queryError('23514', 'user_email_key');
    expect(isUniqueViolation(error, 'user_email_key')).toBe(false);
  });

  it('refuses an error that is not from the database', () => {
    expect(isUniqueViolation(new Error('failed'), 'user_email_key')).toBe(
      false,
    );
  });
});
