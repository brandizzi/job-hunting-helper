import { EMAIL_RULES, OPTIONAL_EMAIL_RULES } from './email-rules';

it.each(['ann@example.com', 'ann.lee+jobs@mail.example.co.uk'])(
  'accepts %s',
  (email) => {
    expect(EMAIL_RULES.validate(email)).toBe(true);
  },
);

it.each(['ann', 'ann@example', 'ann@@example.com', 'ann@example..com'])(
  'refuses %s',
  (email) => {
    expect(EMAIL_RULES.validate(email)).toBe('Enter a valid email');
  },
);

it('accepts no email only when it is optional', () => {
  expect(EMAIL_RULES.validate('')).toBe('Enter a valid email');
  expect(OPTIONAL_EMAIL_RULES.validate('')).toBe(true);
  expect(OPTIONAL_EMAIL_RULES.validate('ann')).toBe('Enter a valid email');
});
