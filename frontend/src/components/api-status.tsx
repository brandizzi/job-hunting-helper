'use client';

import Alert from 'react-bootstrap/Alert';
import { useHealth } from '@/api/health';

/** Placeholder for the first screens: shows that the UI reaches the API. */
export function ApiStatus() {
  const { isPending, isError } = useHealth();

  if (isPending) {
    return <p>Connecting to the server…</p>;
  }
  if (isError) {
    return <Alert variant="danger">The server is not available.</Alert>;
  }
  return <Alert variant="success">The server is running.</Alert>;
}
