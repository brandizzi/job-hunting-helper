import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  answerWith,
  type FakeResponse,
  mockFetch,
  renderWithApi,
  UNAUTHORIZED,
} from '@/test-utils';
import { Header } from './header';
import { RequireLogin } from './require-login';

const router = { replace: jest.fn() };
jest.mock('next/navigation', () => ({ useRouter: () => router }));
beforeEach(() => router.replace.mockReset());
afterEach(() => window.history.replaceState(null, '', '/'));

const ANN = { id: '1', email: 'ann@example.com' };
const fetchMock = mockFetch();

function renderPage(responses: Record<string, FakeResponse>) {
  answerWith(fetchMock, responses);
  renderWithApi(
    <RequireLogin>
      <Header />
      <p>Private page</p>
    </RequireLogin>,
  );
}

it('shows the page and the email to a logged-in user', async () => {
  renderPage({ '/auth/me': { body: ANN } });
  expect(screen.queryByText('Private page')).not.toBeInTheDocument();
  expect(await screen.findByText('Private page')).toBeInTheDocument();
  expect(screen.getByText(ANN.email)).toBeInTheDocument();
  expect(router.replace).not.toHaveBeenCalled();
});

it('sends others to log in, and back afterwards', async () => {
  window.history.replaceState(null, '', '/applications?page=2');
  renderPage({ '/auth/me': UNAUTHORIZED });
  await waitFor(() =>
    expect(router.replace).toHaveBeenCalledWith(
      '/login?next=%2Fapplications%3Fpage%3D2',
    ),
  );
  expect(screen.queryByText('Private page')).not.toBeInTheDocument();
});

it('does not take a server failure for a missing login', async () => {
  renderPage({ '/auth/me': { status: 502 } });
  expect(await screen.findByRole('alert')).toHaveTextContent('not available');
  expect(router.replace).not.toHaveBeenCalled();
});

it('hides the page after logging out', async () => {
  renderPage({ '/auth/me': { body: ANN }, '/auth/logout': { status: 204 } });
  await userEvent.click(await screen.findByRole('button', { name: 'Log out' }));
  await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/login'));
  expect(screen.queryByText('Private page')).not.toBeInTheDocument();
});

it('tells when logging out failed', async () => {
  renderPage({ '/auth/me': { body: ANN }, '/auth/logout': { status: 502 } });
  await userEvent.click(await screen.findByRole('button', { name: 'Log out' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'You are still logged in',
  );
  expect(screen.getByText('Private page')).toBeInTheDocument();
});
