'use client';

import Alert from 'react-bootstrap/Alert';
import { errorMessage } from '@/api/error-message';
import { isInvalidInvitation, useInvitationCheck } from '@/api/invitations';
import { useLinkToken } from '@/hooks/use-link-token';
import { SignUpForm } from './sign-up-form';

/** Works only when opened from the link of a valid invitation. */
export function SignUpScreen() {
  const token = useLinkToken();
  if (token === undefined) {
    return <Checking />;
  }
  if (!token) {
    return <InvalidInvitation />;
  }
  // The key starts over when another link is opened in the same tab.
  return <InvitedSignUp key={token} token={token} />;
}

function InvitedSignUp({ token }: { token: string }) {
  const { data: invitation, isError, error } = useInvitationCheck(token);
  if (invitation) {
    return <SignUpForm token={token} invitedEmail={invitation.email} />;
  }
  if (isInvalidInvitation(error)) {
    return <InvalidInvitation />;
  }
  if (isError) {
    return <Alert variant="danger">{errorMessage(error)}</Alert>;
  }
  return <Checking />;
}

function Checking() {
  return <p>Checking the invitation…</p>;
}

function InvalidInvitation() {
  return (
    <Alert variant="danger">
      This invitation link does not work. It may be incomplete, expired, already
      used or cancelled. Ask whoever invited you for a new one.
    </Alert>
  );
}
