import { ProgressiveDelay } from './progressive-delay.ts';

const { jest } = import.meta;
const SECOND = 1000;
const MINUTE = 60 * SECOND;

describe('ProgressiveDelay', () => {
  let delay: ProgressiveDelay;

  beforeEach(() => {
    jest.useFakeTimers();
    delay = new ProgressiveDelay(3);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  function fail(times: number, key = 'ann') {
    for (let i = 0; i < times; i += 1) {
      delay.addFailure(key);
    }
  }

  it('does not delay the first failures', () => {
    expect(delay.remainingMs('ann')).toBe(0);
    fail(3);
    expect(delay.remainingMs('ann')).toBe(0);
  });

  it('doubles the wait after each further failure, up to 5 minutes', () => {
    fail(3);
    const waits = Array.from({ length: 11 }, () => {
      fail(1);
      return delay.remainingMs('ann') / SECOND;
    });
    expect(waits).toEqual([1, 2, 4, 8, 16, 32, 64, 128, 256, 300, 300]);
  });

  it('allows an attempt when the wait ends', () => {
    fail(5);
    jest.advanceTimersByTime(1.5 * SECOND);
    expect(delay.remainingMs('ann')).toBe(0.5 * SECOND);
    jest.advanceTimersByTime(0.5 * SECOND);
    expect(delay.remainingMs('ann')).toBe(0);
  });

  it('counts each key separately', () => {
    fail(5);
    expect(delay.remainingMs('bob')).toBe(0);
  });

  it('starts again after being cleared', () => {
    fail(5);
    delay.clear('ann');
    fail(3);
    expect(delay.remainingMs('ann')).toBe(0);
  });

  it('takes back only one failure', () => {
    fail(5);
    delay.undoFailure('ann');
    expect(delay.remainingMs('ann')).toBe(0);
    fail(1);
    expect(delay.remainingMs('ann')).toBe(2 * SECOND);
  });

  it('forgets a key after an hour without failures', () => {
    fail(5, 'ann');
    jest.advanceTimersByTime(30 * MINUTE);
    fail(5, 'bob');
    jest.advanceTimersByTime(30 * MINUTE);

    fail(1, 'ann');

    expect(delay.remainingMs('ann')).toBe(0);
    fail(1, 'bob');
    expect(delay.remainingMs('bob')).toBe(4 * SECOND);
  });

  it('removes forgotten keys from memory', () => {
    fail(1, 'ann');
    fail(1, 'bob');
    jest.advanceTimersByTime(60 * MINUTE);
    fail(1, 'eve');
    expect(delay.size).toBe(1);
  });
});
