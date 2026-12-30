import 'bootstrap/dist/css/bootstrap.min.css';
import type { Metadata } from 'next';
import { connection } from 'next/server';
import type { ReactNode } from 'react';
import { ApiProvider } from '@/api/api-provider';
import { Footer } from '@/components/footer';

export const metadata: Metadata = {
  title: { default: 'Job Hunting Helper', template: '%s – Job Hunting Helper' },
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
    // Bootstrap scrolls smoothly; the attribute tells Next.js not to do so when
    // the page changes.
    <html lang="en" data-scroll-behavior="smooth">
      <body className="d-flex flex-column min-vh-100">
        <ApiProvider>{children}</ApiProvider>
        <Footer sourceUrl={sourceUrl} />
      </body>
    </html>
  );
}
