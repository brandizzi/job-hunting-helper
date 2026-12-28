import { isAppUrl } from './is-app-url.ts';

describe('isAppUrl', () => {
  it.each([
    'https://jobs.example.com',
    'https://jobs.example.com/',
    'https://jobs.example.com:8443',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ])('accepts %s', (value) => {
    expect(isAppUrl(value)).toBe(true);
  });

  it.each([
    ['a missing value', undefined],
    ['something that is not a URL', 'jobs.example.com'],
    ['HTTP on another machine', 'http://jobs.example.com'],
    ['another protocol', 'ftp://localhost'],
    ['a path', 'https://example.com/jobs'],
    ['a query', 'https://example.com/?a=1'],
    ['a user name', 'https://user@example.com'],
  ])('refuses %s', (_, value) => {
    expect(isAppUrl(value)).toBe(false);
  });
});
