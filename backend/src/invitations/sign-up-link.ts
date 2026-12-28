/**
 * The link to send to the invited person. The token is in the fragment, which
 * browsers do not send to servers, so it stays out of access logs.
 */
export function signUpLink(appUrl: string, token: string): string {
  const url = new URL('/signup', appUrl);
  url.hash = `token=${token}`;
  return url.href;
}
