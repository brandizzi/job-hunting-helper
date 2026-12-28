import { MemoryStore } from 'express-session';
import { sessionOptions } from './session-options.ts';

describe('sessionOptions', () => {
  function cookieFor(APP_URL: string) {
    const environment = { APP_URL, SESSION_SECRET: 'secret' };
    return sessionOptions(environment, new MemoryStore()).cookie;
  }

  it('protects the cookie', () => {
    expect(cookieFor('https://jobs.example.com')).toMatchObject({
      httpOnly: true,
      sameSite: 'strict',
      secure: true,
    });
  });

  it('allows HTTP only when the app itself uses it', () => {
    expect(cookieFor('http://localhost:3000')).toMatchObject({ secure: false });
  });
});
