import { ApiError } from './client';

/** What to tell the user about a failed request. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status < 500) {
    return error.message;
  }
  return 'The server is not available. Please try again later.';
}
