import { generateToken, hashToken } from './tokens.ts';

describe('generateToken', () => {
  it('has 256 bits and only characters that are safe in a URL', () => {
    const token = generateToken();
    expect(Buffer.from(token, 'base64url')).toHaveLength(32);
    expect(token).toMatch(/^[\w-]+$/);
  });

  it('gives a different token each time', () => {
    expect(generateToken()).not.toBe(generateToken());
  });
});

describe('hashToken', () => {
  it('is SHA-256 in hexadecimal', () => {
    expect(hashToken('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
  });
});
