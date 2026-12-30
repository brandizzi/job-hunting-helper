import { ApiError } from '@/api/client';
import { useCountdown } from './use-countdown';

/**
 * The wait that the backend imposes after too many wrong passwords. `error` is
 * the one of the last attempt.
 */
export function useAttemptDelay(error: unknown) {
  const [secondsLeft, startCountdown] = useCountdown();
  const isOver = secondsToWait(error) > 0 && secondsLeft === 0;
  return {
    secondsLeft,
    /** Without the request to wait, once the wait is over. */
    visibleError: isOver ? null : error,
    /** To be called when an attempt fails. */
    start: (failure: unknown) => startCountdown(secondsToWait(failure)),
  };
}

function secondsToWait(error: unknown): number {
  if (!(error instanceof ApiError)) {
    return 0;
  }
  return error.secondsToWait ?? 0;
}
