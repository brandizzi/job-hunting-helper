import type { Metadata } from 'next';
import { LoginScreen } from '@/components/login-screen';
import { AuthPage } from '@/components/auth-page';
import { pathAfterLogin } from '@/login-path';

export const metadata: Metadata = { title: 'Log in' };

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const { next } = await searchParams;
  return (
    <AuthPage title="Log in">
      <LoginScreen destination={pathAfterLogin(next)} />
    </AuthPage>
  );
}
