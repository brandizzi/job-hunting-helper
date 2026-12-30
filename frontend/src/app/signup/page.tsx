import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthPage } from '@/components/auth-page';
import { SignUpScreen } from '@/components/sign-up-screen';

export const metadata: Metadata = { title: 'Create your account' };

export default function SignUpPage() {
  return (
    <AuthPage title="Create your account">
      <SignUpScreen />
      <p className="mt-4">
        Already have an account? <Link href="/login">Log in</Link>
      </p>
    </AuthPage>
  );
}
