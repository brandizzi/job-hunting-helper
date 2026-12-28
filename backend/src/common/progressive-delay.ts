const FIRST_WAIT_MS = 1000;
const LONGEST_WAIT_MS = 5 * 60 * 1000;
const FORGET_AFTER_MS = 60 * 60 * 1000;

interface Entry {
  failures: number;
  lastFailureAt: number;
  waitUntil: number;
}

/**
 * Counts failures per key, in memory. After some free ones, each failure
 * doubles the time to wait before the next attempt.
 */
export class ProgressiveDelay {
  /** From the oldest last failure to the newest. */
  private readonly entries = new Map<string, Entry>();

  constructor(private readonly freeFailures: number) {}

  /** The time left to wait, or 0 if an attempt is allowed now. */
  remainingMs(key: string): number {
    const entry = this.entries.get(key);
    return entry ? Math.max(0, entry.waitUntil - performance.now()) : 0;
  }

  addFailure(key: string): void {
    const now = performance.now();
    this.forgetOldEntries(now);

    const failures = (this.entries.get(key)?.failures ?? 0) + 1;
    // Deleted first, so that the entry moves to the end of the map.
    this.entries.delete(key);
    this.entries.set(key, {
      failures,
      lastFailureAt: now,
      waitUntil: now + this.waitAfter(failures),
    });
  }

  /** Takes back the last failure, together with its wait. */
  undoFailure(key: string): void {
    const entry = this.entries.get(key);
    if (!entry) {
      return;
    }
    entry.failures -= 1;
    entry.waitUntil = 0;
    if (entry.failures === 0) {
      this.entries.delete(key);
    }
  }

  clear(key: string): void {
    this.entries.delete(key);
  }

  /** The number of keys in memory. */
  get size(): number {
    return this.entries.size;
  }

  private waitAfter(failures: number): number {
    const delayedFailures = failures - this.freeFailures;
    if (delayedFailures <= 0) {
      return 0;
    }
    return Math.min(
      FIRST_WAIT_MS * 2 ** (delayedFailures - 1),
      LONGEST_WAIT_MS,
    );
  }

  private forgetOldEntries(now: number): void {
    for (const [key, { lastFailureAt }] of this.entries) {
      if (now - lastFailureAt < FORGET_AFTER_MS) {
        return;
      }
      this.entries.delete(key);
    }
  }
}
