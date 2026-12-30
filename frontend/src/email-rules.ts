import isEmail from 'validator/lib/isEmail';

/**
 * For the `register` function of React Hook Form. The backend's `@IsEmail()`
 * uses the same `isEmail`, so both accept the same emails.
 */
export const EMAIL_RULES = {
  required: 'Enter your email',
  validate: (email: string) => isEmail(email) || 'Enter a valid email',
};

export const OPTIONAL_EMAIL_RULES = {
  validate: (email: string) => email === '' || EMAIL_RULES.validate(email),
};
