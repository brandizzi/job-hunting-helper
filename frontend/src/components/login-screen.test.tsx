import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  answerWith,
  mockFetch,
  renderWithApi,
  UNAUTHORIZED,
} from '@/test-utils';
import { LoginScreen } from './login-screen';

const router = { replace: jest.fn() };
jest.mock('next/navigation', () => ({ useRouter: () => router }));
beforeEach(() => router.replace.mockReset());

const ANN = { id: '1', email: 'ann@example.com' };
const fetchMock = mockFetch();

it('goes to the destination after logging in', async () => {
  answerWith(fetchMock, {
    '/auth/me': UNAUTHORIZED,
    '/auth/login': { body: ANN },
  });
  renderWithApi(<LoginScreen destination="/applications" />);
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Email'), ANN.email);
  await user.type(screen.getByLabelText('Password'), '1234567890');
  expect(router.replace).not.toHaveBeenCalled();

  await user.click(screen.getByRole('button', { name: 'Log in' }));
  await waitFor(() =>
    expect(router.replace).toHaveBeenCalledWith('/applications'),
  );
});

it('goes there at once if the user is already logged in', async () => {
  answerWith(fetchMock, { '/auth/me': { body: ANN } });
  renderWithApi(<LoginScreen destination="/" />);
  await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/'));
});
