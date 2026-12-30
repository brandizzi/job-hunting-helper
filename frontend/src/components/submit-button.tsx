import type { ReactNode } from 'react';
import Button from 'react-bootstrap/Button';

interface SubmitButtonProps {
  isPending: boolean;
  /** How long the user still has to wait before trying again. */
  secondsLeft?: number;
  children: ReactNode;
}

export function SubmitButton({
  isPending,
  secondsLeft = 0,
  children,
}: SubmitButtonProps) {
  const isWaiting = secondsLeft > 0;
  return (
    <Button type="submit" disabled={isPending || isWaiting}>
      {isWaiting ? `Try again in ${secondsLeft} s` : children}
    </Button>
  );
}
