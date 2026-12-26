import { hashPassword, verifyPassword } from './passwords.ts';

describe('passwords', () => {
  it('are hashed with Argon2id and the settings of the TRD', async () => {
    expect(await hashPassword('correct horse')).toMatch(
      /^\$argon2id\$v=19\$m=19456,t=2,p=1\$/,
    );
  });

  it('have a different hash each time', async () => {
    const first = await hashPassword('correct horse');
    expect(await hashPassword('correct horse')).not.toBe(first);
  });

  it('are verified against their hash', async () => {
    const hash = await hashPassword('correct horse');
    expect(await verifyPassword(hash, 'correct horse')).toBe(true);
    expect(await verifyPassword(hash, 'Correct horse')).toBe(false);
  });
});
