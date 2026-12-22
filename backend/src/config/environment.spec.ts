import { validateEnvironment } from './environment.ts';

const DATABASE_URL = 'postgres://user:hidden-password@localhost:5432/app';

describe('validateEnvironment', () => {
  it('applies defaults', () => {
    const environment = validateEnvironment({ DATABASE_URL });

    expect(environment.PORT).toBe(3001);
    expect(environment.TRUST_PROXY).toBeUndefined();
  });

  it('converts the port to a number', () => {
    expect(validateEnvironment({ DATABASE_URL, PORT: '8080' }).PORT).toBe(8080);
  });

  it('requires the database address', () => {
    expect(() => validateEnvironment({})).toThrow(/DATABASE_URL/);
  });

  it('does not reveal values in error messages', () => {
    const invalid = 'mysql://user:hidden-password@localhost/app';

    expect(() => validateEnvironment({ DATABASE_URL: invalid })).toThrow(
      expect.objectContaining({
        message: expect.not.stringContaining('hidden-password'),
      }),
    );
  });
});
