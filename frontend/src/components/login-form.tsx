'use client';

import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import { useForm } from 'react-hook-form';
import { ApiError, type Schemas } from '@/api/client';
import { useLogin } from '@/api/current-user';
import { errorMessage } from '@/api/error-message';
import { useCountdown } from '@/hooks/use-countdown';
import { PASSWORD_RULES } from '@/password-rules';
import { showFieldErrors } from './show-field-errors';
import { TextField } from './text-field';

const EMAIL_RULES = {
  required: 'Enter your email',
  pattern: { value: /^\S+@\S+$/, message: 'Enter a valid email' },
};

/** Whoever shows the form reacts to the change of the current user. */
export function LoginForm() {
  const { register, handleSubmit, setError, formState } =
    useForm<Schemas['LoginDto']>();
  const { errors } = formState;
  const login = useLogin();
  const [secondsLeft, startCountdown] = useCountdown();

  const isWaiting = secondsLeft > 0;
  const isWaitOver = secondsToWait(login.error) > 0 && !isWaiting;
  const showsError = login.isError && !isWaitOver;

  const submit = handleSubmit((values) => {
    login.mutate(values, {
      onError: (error) => {
        showFieldErrors(error, values, setError);
        startCountdown(secondsToWait(error));
      },
    });
  });

  return (
    <Form noValidate onSubmit={submit}>
      {showsError && (
        <Alert variant="danger">{errorMessage(login.error)}</Alert>
      )}
      <TextField
        id="email"
        label="Email"
        type="email"
        autoComplete="username"
        error={errors.email?.message}
        {...register('email', EMAIL_RULES)}
      />
      <TextField
        id="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password', PASSWORD_RULES)}
      />
      <Button type="submit" disabled={login.isPending || isWaiting}>
        {isWaiting ? `Try again in ${secondsLeft} s` : 'Log in'}
      </Button>
    </Form>
  );
}

function secondsToWait(error: unknown): number {
  if (!(error instanceof ApiError)) {
    return 0;
  }
  return error.secondsToWait ?? 0;
}
