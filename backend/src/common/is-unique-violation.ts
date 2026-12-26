import { QueryFailedError } from 'typeorm';

const POSTGRESQL_UNIQUE_VIOLATION_ERROR_CODE = '23505';

/** Whether a query failed because of the given unique index or constraint. */
export function isUniqueViolation(error: unknown, name: string): boolean {
  if (!(error instanceof QueryFailedError)) {
    return false;
  }
  const { code, constraint } = error.driverError as {
    code?: string;
    constraint?: string;
  };
  if (code !== POSTGRESQL_UNIQUE_VIOLATION_ERROR_CODE) {
    return false;
  }
  if (constraint !== name) {
    return false;
  }
  return true;
}
