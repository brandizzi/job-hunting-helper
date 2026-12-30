import type { ReactNode } from 'react';
import { Header } from '@/components/header';
import { Main } from '@/components/main';
import { RequireLogin } from '@/components/require-login';

/** For all pages that need a login. The folder is not part of their URLs. */
export default function PrivateLayout({ children }: { children: ReactNode }) {
  return (
    <RequireLogin>
      <Header />
      <Main>{children}</Main>
    </RequireLogin>
  );
}
