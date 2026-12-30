'use client';

import Link from 'next/link';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import { useCurrentUser, useLogout } from '@/api/current-user';
import { errorMessage } from '@/api/error-message';

/** The top of private pages. */
export function Header() {
  const { data: user } = useCurrentUser();
  const logout = useLogout();

  return (
    <header className="border-bottom bg-body-tertiary">
      <div className="container d-flex align-items-center gap-3 py-2">
        <Link href="/" className="navbar-brand me-auto">
          Job Hunting Helper
        </Link>
        <span className="d-none d-sm-inline text-truncate text-body-secondary">
          {user?.email}
        </span>
        <Link href="/settings">Settings</Link>
        <Button
          variant="outline-secondary"
          size="sm"
          className="flex-shrink-0"
          disabled={logout.isPending}
          onClick={() => logout.mutate()}
        >
          Log out
        </Button>
      </div>
      {logout.isError && (
        <Alert variant="danger" className="container">
          You are still logged in. {errorMessage(logout.error)}
        </Alert>
      )}
    </header>
  );
}
