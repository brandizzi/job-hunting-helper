'use client';

import { useRouter } from 'next/navigation';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import { useForm } from 'react-hook-form';
import { useSignUp } from '@/api/current-user';
import { errorMessage } from '@/api/error-message';
import { EMAIL_RULES } from '@/email-rules';
import { MIN_PASSWORD_LENGTH, PASSWORD_RULES } from '@/password-rules';
import { PasswordField } from './password-field';
import { showFieldErrors } from './show-field-errors';
import { TextField } from './text-field';

interface SignUpFormProps {
  token: string;
  /** The only email that the invitation accepts, if it is for one. */
  invitedEmail: string | null;
}

export function SignUpForm({ token, invitedEmail }: SignUpFormProps) {
  const router = useRouter();
  const { register, handleSubmit, setError, formState } = useForm({
    defaultValues: { email: invitedEmail ?? '', password: '' },
  });
  const { errors } = formState;
  const signUp = useSignUp();
  const emailHelp = invitedEmail ? 'The invitation is for this email' : '';

  const submit = handleSubmit((values) => {
    signUp.mutate(
      { token, ...values },
      {
        // The new user is already logged in.
        onSuccess: () => router.replace('/'),
        onError: (error) => showFieldErrors(error, values, setError),
      },
    );
  });

  return (
    <Form noValidate onSubmit={submit}>
      {signUp.isError && (
        <Alert variant="danger">{errorMessage(signUp.error)}</Alert>
      )}
      <TextField
        id="email"
        label="Email"
        type="email"
        autoComplete="username"
        readOnly={invitedEmail !== null}
        help={emailHelp}
        error={errors.email?.message}
        {...register('email', EMAIL_RULES)}
      />
      <PasswordField
        id="password"
        label="Password"
        autoComplete="new-password"
        help={`At least ${MIN_PASSWORD_LENGTH} characters`}
        error={errors.password?.message}
        {...register('password', PASSWORD_RULES)}
      />
      <Button type="submit" disabled={signUp.isPending || signUp.isSuccess}>
        Create account
      </Button>
    </Form>
  );
}
