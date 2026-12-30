'use client';

import Alert from 'react-bootstrap/Alert';
import Form from 'react-bootstrap/Form';
import { useForm } from 'react-hook-form';
import type { Schemas } from '@/api/client';
import {
  isWrongPassword,
  useChangePassword,
  useCurrentUser,
} from '@/api/current-user';
import { useAttemptDelay } from '@/hooks/use-attempt-delay';
import { MIN_PASSWORD_LENGTH, PASSWORD_RULES } from '@/password-rules';
import { ErrorAlert } from './error-alert';
import { PasswordField } from './password-field';
import { showFieldErrors } from './show-field-errors';
import { SubmitButton } from './submit-button';

export function ChangePasswordForm() {
  const { register, handleSubmit, reset, setError, formState } = useForm<
    Schemas['ChangePasswordDto']
  >({ defaultValues: { currentPassword: '', newPassword: '' } });
  const { errors } = formState;
  const { data: user } = useCurrentUser();
  const change = useChangePassword();
  const delay = useAttemptDelay(change.error);
  // This one is shown next to its field.
  const alertError = isWrongPassword(change.error) ? null : delay.visibleError;

  const submit = handleSubmit((values) => {
    change.mutate(values, {
      onSuccess: () => reset(),
      onError: (error) => {
        showFieldErrors(error, values, setError);
        if (isWrongPassword(error)) {
          setError(
            'currentPassword',
            { message: 'Wrong password' },
            { shouldFocus: true },
          );
        }
        delay.start(error);
      },
    });
  });

  return (
    <Form noValidate onSubmit={submit}>
      {change.isSuccess && (
        <Alert variant="success">
          Your password was changed, and you were logged out everywhere else.
        </Alert>
      )}
      <ErrorAlert error={alertError} />
      {/* Tells password managers which account to update. */}
      <input
        type="text"
        autoComplete="username"
        value={user?.email ?? ''}
        readOnly
        hidden
      />
      <PasswordField
        id="current-password"
        label="Current password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register('currentPassword', PASSWORD_RULES)}
      />
      <PasswordField
        id="new-password"
        label="New password"
        autoComplete="new-password"
        help={`At least ${MIN_PASSWORD_LENGTH} characters`}
        error={errors.newPassword?.message}
        {...register('newPassword', PASSWORD_RULES)}
      />
      <SubmitButton
        isPending={change.isPending}
        secondsLeft={delay.secondsLeft}
      >
        Change password
      </SubmitButton>
    </Form>
  );
}
