import { act, renderHook } from '@testing-library/react';
import { useCountdown } from './use-countdown';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

function startCountdown(seconds: number) {
  const { result } = renderHook(useCountdown);
  act(() => result.current[1](seconds));
  return () => result.current[0];
}

function wait(milliseconds: number) {
  act(() => jest.advanceTimersByTime(milliseconds));
}

it('is stopped at first', () => {
  const { result } = renderHook(useCountdown);
  expect(result.current[0]).toBe(0);
});

it('counts down to zero and stops', () => {
  const secondsLeft = startCountdown(3);
  expect(secondsLeft()).toBe(3);
  wait(1000);
  expect(secondsLeft()).toBe(2);
  wait(2000);
  expect(secondsLeft()).toBe(0);
  expect(jest.getTimerCount()).toBe(0);
});

it('catches up after a timer that was late', () => {
  const secondsLeft = startCountdown(60);
  jest.setSystemTime(Date.now() + 49_000);
  wait(1000);
  expect(secondsLeft()).toBe(10);
});
