/** The only rule for passwords (PRD 7.1). The backend checks it too. */
export const MIN_PASSWORD_LENGTH = 10;

/** For the `register` function of React Hook Form. */
export const PASSWORD_RULES = {
  required: 'Enter the password',
  minLength: {
    value: MIN_PASSWORD_LENGTH,
    message: `Passwords have at least ${MIN_PASSWORD_LENGTH} characters`,
  },
};
