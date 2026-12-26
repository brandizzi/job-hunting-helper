import { createHash, randomBytes } from 'node:crypto';

/** A secret for a link, with 256 random bits, safe to put in a URL. */
export function generateToken(): string {
  return randomBytes(32).toString('base64url');
}

/**
 * The only form in which a token is stored. A fast hash is enough because
 * tokens, unlike passwords, are too random to guess.
 */
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
