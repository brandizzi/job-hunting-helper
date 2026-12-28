import { STATUS_CODES } from 'node:http';
import {
  InvalidCredentialsError,
  TooManyAttemptsError,
} from '../auth/auth.errors.ts';
import { AppError, NotFoundError } from './errors.ts';
import { type FieldErrors, InvalidFieldsException } from './http-errors.ts';

/** The one format of all error responses (TRD 3.3). */
export interface ErrorBody {
  /** Stable, for the UI to rely on. */
  code: string;
  message: string;
  /** Only for invalid fields. */
  fields?: FieldErrors;
}

export interface ErrorResponse {
  status: number;
  headers: Record<string, string>;
  body: ErrorBody;
}

export function errorResponse(error: unknown): ErrorResponse {
  if (error instanceof AppError) {
    const { code, message } = error;
    const headers: Record<string, string> = {};
    if (error instanceof TooManyAttemptsError) {
      headers['Retry-After'] = String(error.secondsToWait);
    }
    return { status: appErrorStatus(error), headers, body: { code, message } };
  }
  if (error instanceof InvalidFieldsException) {
    const { message, fields } = error;
    return {
      status: error.getStatus(),
      headers: {},
      body: { code: 'invalid_fields', message, fields },
    };
  }
  return standardResponse(httpStatus(error));
}

/** Most errors of the services are about what the user sent. */
function appErrorStatus(error: AppError): number {
  if (error instanceof NotFoundError) {
    return 404;
  }
  if (error instanceof InvalidCredentialsError) {
    return 401;
  }
  if (error instanceof TooManyAttemptsError) {
    return 429;
  }
  return 400;
}

/**
 * NestJS and Express put the status in their errors, such as 413 for a body
 * that is too large. Any other error is a fault of the server.
 */
function httpStatus(error: unknown): number {
  const status = (error as { status?: unknown } | null | undefined)?.status;
  if (typeof status !== 'number') {
    return 500;
  }
  return status in STATUS_CODES ? status : 500;
}

/** Uses only the status, since the error itself may reveal internal details. */
function standardResponse(status: number): ErrorResponse {
  const message = STATUS_CODES[status] ?? 'Error';
  const code = message.toLowerCase().replaceAll(/[^a-z]+/g, '_');
  return { status, headers: {}, body: { code, message } };
}
