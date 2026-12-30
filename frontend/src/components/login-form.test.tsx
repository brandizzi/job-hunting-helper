import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  answerWith,
  type FakeResponse,
  mockFetch,
  renderWithApi,
} from '@/test-utils';
import { LoginForm } from './login-form';

const EMAIL = 'ann@example.com';
const PASSWORD = '1234567890';

const fetchMock = mockFetch();

async function logIn(
  { email = EMAIL, password = PASSWORD },
  response: FakeResponse = { body: { id: '1', email } },
) {
  answerWith(fetchMock, { '/auth/login': response });
  renderWithApi(<LoginForm />);
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Email'), email);
  // Enter, because forms must work with the keyboard only.
  await user.type(screen.getByLabelText('Password'), `${password}{Enter}`);
}

it('sends the email and password', async () => {
  await logIn({});
  expect(fetchMock).toHaveBeenCalledWith(
    '/api/auth/login',
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
    }),
  );
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('refuses a password of 9 characters without sending it', async () => {
  await logIn({ password: '123456789' });
  const field = screen.getByLabelText('Password');
  expect(field).toBeInvalid();
  expect(field).toHaveAccessibleDescription(
    'Passwords have at least 10 characters',
  );
  expect(fetchMock).not.toHaveBeenCalled();
});

it('refuses an invalid email without sending it', async () => {
  await logIn({ email: 'ann' });
  expect(screen.getByLabelText('Email')).toHaveAccessibleDescription(
    'Enter a valid email',
  );
  expect(fetchMock).not.toHaveBeenCalled();
});

it('tells that the email or password is wrong', async () => {
  const body = { code: 'invalid_credentials', message: 'Wrong password' };
  await logIn({}, { status: 401, body });
  expect(await screen.findByRole('alert')).toHaveTextContent('Wrong password');
  expect(screen.getByRole('button', { name: 'Log in' })).toBeEnabled();
});

it('shows errors of the backend next to their fields', async () => {
  const fields = { email: ['email must be an email'] };
  const body = { code: 'invalid_fields', message: 'Invalid', fields };
  await logIn({}, { status: 400, body });
  await screen.findByRole('alert');
  expect(screen.getByLabelText('Email')).toHaveAccessibleDescription(
    'email must be an email',
  );
});

it('makes the user wait after too many attempts', async () => {
  await logIn(
    {},
    {
      status: 429,
      headers: { 'Retry-After': '1' },
      body: { code: 'too_many_attempts', message: 'Too many attempts' },
    },
  );
  expect(await screen.findByRole('alert')).toHaveTextContent('Too many');
  expect(screen.getByRole('button')).toHaveTextContent('Try again in 1 s');
  expect(screen.getByRole('button')).toBeDisabled();

  const button = await screen.findByRole(
    'button',
    { name: 'Log in' },
    { timeout: 2000 },
  );
  expect(button).toBeEnabled();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});
