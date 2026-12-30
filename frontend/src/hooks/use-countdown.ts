import { useEffect, useState } from 'react';

/** Gives the seconds left, 0 when stopped, and a function to start it. */
export function useCountdown(): [number, (seconds: number) => void] {
  const [end, setEnd] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const isRunning = secondsLeft > 0;

  useEffect(() => {
    if (!isRunning) {
      return;
    }
    // Uses the clock, since browsers slow down the timers of hidden tabs.
    const timer = setInterval(() => {
      setSecondsLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000)));
    }, 1000);
    return () => clearInterval(timer);
  }, [end, isRunning]);

  function start(seconds: number) {
    setEnd(Date.now() + seconds * 1000);
    setSecondsLeft(seconds);
  }

  return [secondsLeft, start];
}
