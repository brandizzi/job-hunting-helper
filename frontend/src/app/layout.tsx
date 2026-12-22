import 'bootstrap/dist/css/bootstrap.min.css';
import type { Metadata } from 'next';
import { connection } from 'next/server';
import type { ReactNode } from 'react';
import { Footer } from '@/components/footer';
import { StoreProvider } from '@/store/store-provider';

export const metadata: Metadata = {
  title: 'Job Hunting Helper',
  description: 'Keep track of your job applications',
};

const DEFAULT_SOURCE_URL = 'https://github.com/brandizzi/job-hunting-helper';

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  // Render on each request: the security policy needs a new nonce every time,
  // and SOURCE_URL must be read when the app runs, not when it is built.
  await connection();
  const sourceUrl = process.env.SOURCE_URL || DEFAULT_SOURCE_URL;

  return (
    <html lang="en">
      <body className="d-flex flex-column min-vh-100">
        <StoreProvider>
          <main className="container flex-grow-1 py-4">{children}</main>
        </StoreProvider>
        <Footer sourceUrl={sourceUrl} />
      </body>
    </html>
  );
}
