import Alert from 'react-bootstrap/Alert';
import { errorMessage } from '@/api/error-message';

/** Shows why a request failed, or nothing if `error` is null. */
export function ErrorAlert({ error }: { error: unknown }) {
  if (error === null) {
    return null;
  }
  return <Alert variant="danger">{errorMessage(error)}</Alert>;
}
