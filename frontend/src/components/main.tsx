import type { ReactNode } from 'react';

/** The content of a page, between the header and the footer. */
export function Main({ children }: { children: ReactNode }) {
  return <main className="container flex-grow-1 py-4">{children}</main>;
}
