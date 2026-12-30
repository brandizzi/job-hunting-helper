const LOGIN = '/login';
const HOME = '/';

// Only to read paths as the browser does. Nothing is ever sent to it.
const ANY_ORIGIN = 'http://app.invalid';

/** The login page, which sends the user back to `path` afterwards. */
export function loginPath(path: string): string {
  return path === HOME ? LOGIN : `${LOGIN}?next=${encodeURIComponent(path)}`;
}

/**
 * Where to go after logging in. Anyone can write a link to the login page, so
 * `next` is used only if it is a page of this app: otherwise, the link could
 * lead to a site that imitates it.
 */
export function pathAfterLogin(next: unknown): string {
  if (typeof next !== 'string' || !URL.canParse(next, ANY_ORIGIN)) {
    return HOME;
  }
  const { origin, pathname, search, hash } = new URL(next, ANY_ORIGIN);
  if (origin !== ANY_ORIGIN) {
    return HOME;
  }
  // Browsers read "//example.com" as another site.
  if (pathname.startsWith('//') || pathname === LOGIN) {
    return HOME;
  }
  return pathname + search + hash;
}
