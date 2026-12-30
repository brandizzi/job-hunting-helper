'use client';

import { useRouter } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';
import Alert from 'react-bootstrap/Alert';
import { useCurrentUser } from '@/api/current-user';
import { errorMessage } from '@/api/error-message';
import { loginPath } from '@/login-path';
import { Main } from './main';

/**
 * Shows private pages to logged-in users, and sends others to log in. This is
 * for convenience: what protects the data is the API.
 */
export function RequireLogin({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: user, isError, error } = useCurrentUser();
  const isLoggedOut = user === null;

  useEffect(() => {
    if (isLoggedOut) {
      const { pathname, search } = window.location;
      router.replace(loginPath(pathname + search));
    }
  }, [isLoggedOut, router]);

  // First, because a user who is known stays so if checking again fails.
  if (user) {
    return children;
  }
  if (isError) {
    return (
      <Main>
        <Alert variant="danger">{errorMessage(error)}</Alert>
      </Main>
    );
  }
  return (
    <Main>
      <p>Loading…</p>
    </Main>
  );
}
