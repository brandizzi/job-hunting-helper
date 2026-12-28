import { signUpLink } from './sign-up-link.ts';

describe('signUpLink', () => {
  it.each(['https://jobs.example.com', 'https://jobs.example.com/'])(
    'puts the token in the fragment, with the address %s',
    (appUrl) => {
      expect(signUpLink(appUrl, 'a-token_1')).toBe(
        'https://jobs.example.com/signup#token=a-token_1',
      );
    },
  );
});
