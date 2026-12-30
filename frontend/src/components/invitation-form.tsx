'use client';

import Form from 'react-bootstrap/Form';
import { useForm, useWatch } from 'react-hook-form';
import type { Schemas } from '@/api/client';
import type { useCreateInvitation } from '@/api/invitations';
import { OPTIONAL_EMAIL_RULES } from '@/email-rules';
import { ErrorAlert } from './error-alert';
import { showFieldErrors } from './show-field-errors';
import { SubmitButton } from './submit-button';
import { TextField } from './text-field';

interface InvitationFormProps {
  creation: ReturnType<typeof useCreateInvitation>;
  pending: Schemas['InvitationDto'][];
}

export function InvitationForm({ creation, pending }: InvitationFormProps) {
  const { register, handleSubmit, reset, setError, control, formState } =
    useForm({ defaultValues: { email: '' } });
  const email = useWatch({ control, name: 'email' });
  const help = isInvited(email, pending)
    ? 'This email is already invited. The new link replaces the earlier one, which will stop working.'
    : 'If given, only this email can use the invitation.';

  const submit = handleSubmit((values) => {
    creation.mutate(
      { email: values.email || null },
      {
        onSuccess: () => reset(),
        onError: (error) => showFieldErrors(error, values, setError),
      },
    );
  });

  return (
    <Form noValidate onSubmit={submit}>
      <ErrorAlert error={creation.error} />
      <TextField
        id="invited-email"
        label="Email (optional)"
        type="email"
        autoComplete="off"
        help={help}
        error={formState.errors.email?.message}
        {...register('email', OPTIONAL_EMAIL_RULES)}
      />
      <SubmitButton isPending={creation.isPending}>
        Create invitation
      </SubmitButton>
    </Form>
  );
}

function isInvited(
  email: string,
  pending: Schemas['InvitationDto'][],
): boolean {
  return pending.some(
    (invitation) => invitation.email?.toLowerCase() === email.toLowerCase(),
  );
}
