import type { Metadata } from 'next';
import { ChangePasswordForm } from '@/components/change-password-form';
import { InvitationSettings } from '@/components/invitation-settings';

export const metadata: Metadata = { title: 'Account settings' };

export default function SettingsPage() {
  return (
    <>
      <h1>Account settings</h1>
      <div className="row gy-5 gx-md-5">
        <section className="col-md-6">
          <h2 className="h4">Change password</h2>
          <ChangePasswordForm />
        </section>
        <section className="col-md-6">
          <h2 className="h4">Invitations</h2>
          <p>New users can only join with an invitation link.</p>
          <InvitationSettings />
        </section>
      </div>
    </>
  );
}
