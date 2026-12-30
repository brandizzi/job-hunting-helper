import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  answerWith,
  type FakeResponse,
  mockFetch,
  renderWithApi,
} from '@/test-utils';
import { ChangePasswordForm } from './change-password-form';

const CURRENT = 'the old password';
const NEW = 'the new password';
const PATH = '/auth/change-password';

const fetchMock = mockFetch();

async function change(newPassword: string, response: FakeResponse = {}) {
  answerWith(fetchMock, {
    '/auth/me': { body: { id: '1', email: 'ann@example.com' } },
    [PATH]: response,
  });
  renderWithApi(<ChangePasswordForm />);
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Current password'), CURRENT);
  await user.type(screen.getByLabelText('New password'), newPassword);
  await user.click(screen.getByRole('button', { name: 'Change password' }));
}

it('changes the password and clears the form', async () => {
  await change(NEW, { status: 204 });
  expect(await screen.findByRole('alert')).toHaveTextContent('was changed');
  expect(fetchMock).toHaveBeenCalledWith(
    `/api${PATH}`,
    expect.objectContaining({
      body: JSON.stringify({ currentPassword: CURRENT, newPassword: NEW }),
    }),
  );
  expect(screen.getByLabelText('Current password')).toHaveValue('');
  expect(screen.getByLabelText('New password')).toHaveValue('');
});

it('refuses a new password of 9 characters without sending it', async () => {
  await change('123456789');
  expect(screen.getByLabelText('New password')).toBeInvalid();
  expect(fetchMock).not.toHaveBeenCalledWith(`/api${PATH}`, expect.anything());
});

it('tells next to its field that the current password is wrong', async () => {
  const body = { code: 'wrong_password', message: 'Wrong password' };
  await change(NEW, { status: 400, body });
  await screen.findByText('Wrong password');
  expect(screen.getByLabelText('Current password')).toHaveAccessibleDescription(
    'Wrong password',
  );
  expect(screen.getByLabelText('Current password')).toHaveFocus();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('makes the user wait after too many attempts', async () => {
  await change(NEW, {
    status: 429,
    headers: { 'Retry-After': '8' },
    body: { code: 'too_many_attempts', message: 'Too many attempts' },
  });
  expect(await screen.findByRole('alert')).toHaveTextContent('Too many');
  expect(
    screen.getByRole('button', { name: 'Try again in 8 s' }),
  ).toBeDisabled();
});
