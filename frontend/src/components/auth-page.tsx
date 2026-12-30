import type { ReactNode } from 'react';
import { Main } from './main';

interface AuthPageProps {
  title: string;
  children: ReactNode;
}

/** A page with a small form, for visitors who are not logged in. */
export function AuthPage({ title, children }: AuthPageProps) {
  return (
    <Main>
      <div className="row justify-content-center">
        <div className="col-sm-8 col-md-6 col-lg-4">
          <h1>{title}</h1>
          {children}
        </div>
      </div>
    </Main>
  );
}
