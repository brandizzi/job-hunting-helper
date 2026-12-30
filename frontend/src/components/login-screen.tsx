'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useCurrentUser } from '@/api/current-user';
import { LoginForm } from './login-form';

/**
 * Leaves for `destination` once there is a user, who may also be already
 * logged in or have done so in another tab.
 */
export function LoginScreen({ destination }: { destination: string }) {
  const router = useRouter();
  const isLoggedIn = Boolean(useCurrentUser().data);

  useEffect(() => {
    if (isLoggedIn) {
      router.replace(destination);
    }
  }, [isLoggedIn, destination, router]);

  return <LoginForm />;
}
