import type { SessionOptions, Store } from 'express-session';
import type { Environment } from '../config/environment.ts';
import type { SessionContent } from './session.entity.ts';

export const SESSION_COOKIE = 'session';

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

declare module 'express-session' {
  // Adds our own content to the type of `request.session`.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface SessionData extends SessionContent {}
}

/** Sessions as described in TRD 5.1. */
export function sessionOptions(
  { APP_URL, SESSION_SECRET }: Pick<Environment, 'APP_URL' | 'SESSION_SECRET'>,
  store: Store,
): SessionOptions {
  return {
    store,
    name: SESSION_COOKIE,
    secret: SESSION_SECRET,
    // Nothing is stored for visitors who do not log in.
    saveUninitialized: false,
    // Saving unchanged sessions could bring back one that was just deleted.
    resave: false,
    // Each request starts the 30 days again.
    rolling: true,
    cookie: {
      httpOnly: true,
      sameSite: 'strict',
      // Only local development is allowed to use HTTP: see `isAppUrl`.
      secure: new URL(APP_URL).protocol === 'https:',
      maxAge: THIRTY_DAYS_MS,
    },
  };
}
