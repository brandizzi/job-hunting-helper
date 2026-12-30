'use client';

import Alert from 'react-bootstrap/Alert';
import {
  useCreateInvitation,
  useInvitations,
  useRevokeInvitation,
} from '@/api/invitations';
import { formatDate } from '@/format-date';
import { CopyField } from './copy-field';
import { ErrorAlert } from './error-alert';
import { InvitationForm } from './invitation-form';
import { InvitationList } from './invitation-list';

/** Creates invitations, and lists those that can still be used. */
export function InvitationSettings() {
  const { data: invitations, error } = useInvitations();
  const creation = useCreateInvitation();
  const revocation = useRevokeInvitation();
  const created = creation.data;

  function revoke(id: string) {
    revocation.mutate(id, {
      onSuccess: () => {
        // The link on the screen no longer works.
        if (id === created?.id) {
          creation.reset();
        }
      },
    });
  }

  return (
    <>
      <InvitationForm creation={creation} pending={invitations ?? []} />
      {created && (
        <Alert variant="success" className="mt-3">
          <CopyField
            key={created.id}
            id="invitation-link"
            label={`Invitation link for ${created.email ?? 'anyone'}`}
            value={created.link}
          />
          Copy the link now and send it yourself: it can&apos;t be shown again.
          It works once, until {formatDate(created.expiresAt)}.
        </Alert>
      )}
      <h3 className="h5 mt-4">Pending invitations</h3>
      <ErrorAlert error={error} />
      <ErrorAlert error={revocation.error} />
      {invitations && (
        <InvitationList
          invitations={invitations}
          isRevoking={revocation.isPending}
          onRevoke={revoke}
        />
      )}
    </>
  );
}
