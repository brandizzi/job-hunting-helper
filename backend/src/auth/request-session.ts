import type { Request } from 'express';
import { waitFor } from '../common/wait-for.ts';

/**
 * Logs a user in to this browser. The session gets a new identifier, so that
 * one known to someone else before the login is worth nothing after it.
 */
export async function startSession(
  request: Request,
  userId: string,
): Promise<void> {
  await waitFor((done) => request.session.regenerate(done));
  request.session.userId = userId;
  // Saved here so that a failure is reported instead of a successful login.
  await waitFor((done) => request.session.save(done));
}

export async function endSession(request: Request): Promise<void> {
  await waitFor((done) => request.session.destroy(done));
}
