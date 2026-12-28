const LOCAL_HOSTS = ['localhost', '127.0.0.1'];

/**
 * Whether a value is the address of the app: only its origin, without a path.
 * It must use HTTPS, except on the developer's own machine (PRD 7.1).
 */
export function isAppUrl(value: unknown): boolean {
  if (typeof value !== 'string') {
    return false;
  }
  if (!URL.canParse(value)) {
    return false;
  }
  const url = new URL(value);
  if (url.href !== `${url.origin}/`) {
    return false;
  }
  if (url.protocol === 'https:') {
    return true;
  }
  if (url.protocol !== 'http:') {
    return false;
  }
  return LOCAL_HOSTS.includes(url.hostname);
}
