'use client';

import Form from 'react-bootstrap/Form';
import { useForm } from 'react-hook-form';
import type { Schemas } from '@/api/client';
import { useLogin } from '@/api/current-user';
import { EMAIL_RULES } from '@/email-rules';
import { useAttemptDelay } from '@/hooks/use-attempt-delay';
import { PASSWORD_RULES } from '@/password-rules';
import { ErrorAlert } from './error-alert';
import { PasswordField } from './password-field';
import { showFieldErrors } from './show-field-errors';
import { SubmitButton } from './submit-button';
import { TextField } from './text-field';

/** Whoever shows the form reacts to the change of the current user. */
export function LoginForm() {
  const { register, handleSubmit, setError, formState } =
    useForm<Schemas['LoginDto']>();
  const { errors } = formState;
  const login = useLogin();
  const delay = useAttemptDelay(login.error);

  const submit = handleSubmit((values) => {
    login.mutate(values, {
      onError: (error) => {
        showFieldErrors(error, values, setError);
        delay.start(error);
      },
    });
  });

  return (
    <Form noValidate onSubmit={submit}>
      <ErrorAlert error={delay.visibleError} />
      <TextField
        id="email"
        label="Email"
        type="email"
        autoComplete="username"
        error={errors.email?.message}
        {...register('email', EMAIL_RULES)}
      />
      <PasswordField
        id="password"
        label="Password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password', PASSWORD_RULES)}
      />
      <SubmitButton isPending={login.isPending} secondsLeft={delay.secondsLeft}>
        Log in
      </SubmitButton>
    </Form>
  );
}
