'use client';

import Alert from 'react-bootstrap/Alert';
import { useGetHealthQuery } from '@/store/api';

/** Placeholder for the first screens: shows that the UI reaches the API. */
export function ApiStatus() {
  const { isLoading, isError } = useGetHealthQuery();

  if (isLoading) return <p>Connecting to the server…</p>;
  if (isError) {
    return <Alert variant="danger">The server is not available.</Alert>;
  }
  return <Alert variant="success">The server is running.</Alert>;
}
