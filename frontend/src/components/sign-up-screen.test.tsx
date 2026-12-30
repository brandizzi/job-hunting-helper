import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  answerWith,
  type FakeResponse,
  mockFetch,
  renderWithApi,
} from '@/test-utils';
import { SignUpScreen } from './sign-up-screen';

const router = { replace: jest.fn() };
jest.mock('next/navigation', () => ({ useRouter: () => router }));
beforeEach(() => router.replace.mockReset());
afterEach(() => window.history.replaceState(null, '', '/'));

const EMAIL = 'ann@example.com';
const PASSWORD = '1234567890';
const OPEN_INVITATION = { body: { email: null } };
const INVALID_INVITATION = {
  status: 400,
  body: { code: 'invalid_invitation', message: 'Invalid' },
};

const fetchMock = mockFetch();

function openLink(fragment: string, responses: Record<string, FakeResponse>) {
  window.history.replaceState(null, '', `/signup${fragment}`);
  answerWith(fetchMock, responses);
  return renderWithApi(<SignUpScreen />);
}

async function fillAndSend(values: { email?: string; password: string }) {
  const user = userEvent.setup();
  const email = await screen.findByLabelText('Email');
  if (values.email) {
    await user.type(email, values.email);
  }
  const password = screen.getByLabelText('Password');
  await user.type(password, `${values.password}{Enter}`);
}

/** The bodies of the requests sent to a path. */
function sentTo(path: string): unknown[] {
  return fetchMock.mock.calls
    .filter(([url]) => url === `/api${path}`)
    .map(([, { body }]) => JSON.parse(body));
}

it('creates the account and goes to the home page', async () => {
  openLink('#token=secret', {
    '/invitations/check': OPEN_INVITATION,
    '/auth/signup': { status: 201, body: { id: '1', email: EMAIL } },
  });
  await fillAndSend({ email: EMAIL, password: PASSWORD });

  await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/'));
  expect(sentTo('/auth/signup')).toEqual([
    { token: 'secret', email: EMAIL, password: PASSWORD },
  ]);
  // The link no longer works, but the page must not say so before leaving.
  expect(sentTo('/invitations/check')).toEqual([{ token: 'secret' }]);
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

it('does not let the email of the invitation be changed', async () => {
  openLink('#token=secret', {
    '/invitations/check': { body: { email: EMAIL } },
    '/auth/signup': { status: 201, body: { id: '1', email: EMAIL } },
  });
  const email = await screen.findByLabelText('Email');
  expect(email).toHaveValue(EMAIL);
  expect(email).toHaveAttribute('readonly');
  expect(email).toHaveAccessibleDescription('The invitation is for this email');

  await fillAndSend({ password: PASSWORD });
  await waitFor(() =>
    expect(sentTo('/auth/signup')).toEqual([
      { token: 'secret', email: EMAIL, password: PASSWORD },
    ]),
  );
});

it('refuses a password of 9 characters without sending it', async () => {
  openLink('#token=secret', { '/invitations/check': OPEN_INVITATION });
  await fillAndSend({ email: EMAIL, password: '123456789' });
  expect(screen.getByLabelText('Password')).toBeInvalid();
  expect(sentTo('/auth/signup')).toEqual([]);
});

it('shows why the account was not created', async () => {
  const body = { code: 'email_not_accepted', message: 'Not this email' };
  openLink('#token=secret', {
    '/invitations/check': OPEN_INVITATION,
    '/auth/signup': { status: 400, body },
  });
  await fillAndSend({ email: EMAIL, password: PASSWORD });
  expect(await screen.findByRole('alert')).toHaveTextContent('Not this email');
  expect(screen.getByLabelText('Email')).toHaveValue(EMAIL);
  expect(router.replace).not.toHaveBeenCalled();
});

it.each(['', '#token=', '#other=1'])(
  'refuses a link without a token: "%s"',
  (fragment) => {
    openLink(fragment, {});
    expect(screen.getByRole('alert')).toHaveTextContent('does not work');
    expect(fetchMock).not.toHaveBeenCalled();
  },
);

it('refuses an invalid invitation', async () => {
  openLink('#token=used', { '/invitations/check': INVALID_INVITATION });
  expect(await screen.findByRole('alert')).toHaveTextContent('does not work');
  expect(screen.queryByLabelText('Email')).not.toBeInTheDocument();
});

it('does not take a server failure for an invalid invitation', async () => {
  openLink('#token=secret', { '/invitations/check': { status: 502 } });
  expect(await screen.findByRole('alert')).toHaveTextContent('not available');
});

it('checks another link opened in the same tab', async () => {
  openLink('#token=used', { '/invitations/check': INVALID_INVITATION });
  await screen.findByRole('alert');

  answerWith(fetchMock, { '/invitations/check': OPEN_INVITATION });
  act(() => {
    window.history.replaceState(null, '', '/signup#token=new');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
  expect(await screen.findByLabelText('Email')).toBeInTheDocument();
  expect(sentTo('/invitations/check')).toEqual([
    { token: 'used' },
    { token: 'new' },
  ]);
});
