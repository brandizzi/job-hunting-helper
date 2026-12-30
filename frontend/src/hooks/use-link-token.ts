import { useSyncExternalStore } from 'react';

/**
 * The token of a link such as `/signup#token=…`: `null` if there is none, and
 * `undefined` while unknown, because browsers do not send this part of the
 * address to the server that renders the page.
 */
export function useLinkToken(): string | null | undefined {
  return useSyncExternalStore(subscribe, readToken, () => undefined);
}

/** Opening another link in the same tab does not reload the page. */
function subscribe(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

function readToken(): string | null {
  return new URLSearchParams(window.location.hash.slice(1)).get('token');
}
