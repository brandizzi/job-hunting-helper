import type { Metadata } from 'next';
import { LoginScreen } from '@/components/login-screen';
import { Main } from '@/components/main';
import { pathAfterLogin } from '@/login-path';

export const metadata: Metadata = { title: 'Log in' };

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const { next } = await searchParams;
  return (
    <Main>
      <div className="row justify-content-center">
        <div className="col-sm-8 col-md-6 col-lg-4">
          <h1>Log in</h1>
          <LoginScreen destination={pathAfterLogin(next)} />
        </div>
      </div>
    </Main>
  );
}
