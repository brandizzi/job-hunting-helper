import { promisify } from 'node:util';

/**
 * Waits for a function that reports its end through a callback, as in
 * `await waitFor((done) => session.save(done))`.
 */
export function waitFor(
  start: (done: (error?: unknown) => void) => void,
): Promise<void> {
  return promisify(start)();
}
