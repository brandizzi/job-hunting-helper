import { validateEnvironment } from './environment.ts';

const DATABASE_URL = 'postgres://user:hidden-password@localhost:5432/app';
const VALID = {
  DATABASE_URL,
  APP_URL: 'https://jobs.example.com',
  SESSION_SECRET: 'x'.repeat(32),
};

describe('validateEnvironment', () => {
  it('applies defaults', () => {
    const environment = validateEnvironment(VALID);

    expect(environment.PORT).toBe(3001);
    expect(environment.TRUST_PROXY).toBeUndefined();
  });

  it('converts the port to a number', () => {
    expect(validateEnvironment({ ...VALID, PORT: '8080' }).PORT).toBe(8080);
  });

  it.each(['DATABASE_URL', 'APP_URL', 'SESSION_SECRET'])(
    'requires %s',
    (name) => {
      expect(() =>
        validateEnvironment({ ...VALID, [name]: undefined }),
      ).toThrow(name);
    },
  );

  it('refuses an app address without HTTPS', () => {
    expect(() =>
      validateEnvironment({ ...VALID, APP_URL: 'http://jobs.example.com' }),
    ).toThrow(/APP_URL/);
  });

  it('refuses a short session secret', () => {
    expect(() =>
      validateEnvironment({ ...VALID, SESSION_SECRET: 'short' }),
    ).toThrow(/SESSION_SECRET/);
  });

  it('does not reveal values in error messages', () => {
    const invalid = 'mysql://user:hidden-password@localhost/app';

    expect(() =>
      validateEnvironment({ ...VALID, DATABASE_URL: invalid }),
    ).toThrow(
      expect.objectContaining({
        message: expect.not.stringContaining('hidden-password'),
      }),
    );
  });
});
