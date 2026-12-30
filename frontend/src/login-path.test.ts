import { loginPath, pathAfterLogin } from './login-path';

it('remembers the page to go back to', () => {
  const path = '/applications?status=applied&page=2';
  const url = new URL(loginPath(path), 'http://localhost');
  expect(url.pathname).toBe('/login');
  expect(pathAfterLogin(url.searchParams.get('next'))).toBe(path);
});

it('does not mention the home page', () => {
  expect(loginPath('/')).toBe('/login');
});

it.each([
  ['nothing', undefined],
  ['a repeated parameter', ['/a', '/b']],
  ['the login page', '/login?next=/a'],
  ['another site', 'https://example.com/'],
  ['another site without a protocol', '//example.com'],
  ['another site with backslashes', '/\\example.com'],
  ['another site with a tab', '/\t/example.com'],
  ['another site hidden behind a dot', '/.//example.com'],
  ['a script', 'javascript:alert(1)'],
  ['an invalid address', 'http://['],
])('goes to the home page when given %s', (_, next) => {
  expect(pathAfterLogin(next)).toBe('/');
});
