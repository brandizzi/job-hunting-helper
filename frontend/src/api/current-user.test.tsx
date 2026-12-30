import { useQuery } from '@tanstack/react-query';
import { screen, waitFor } from '@testing-library/react';
import {
  answerWith,
  fakeResponse,
  mockFetch,
  renderWithApi,
  UNAUTHORIZED,
} from '@/test-utils';
import { apiGet } from './client';
import { replaceCurrentUser, useCurrentUser } from './current-user';

const ANN = { id: '1', email: 'ann@example.com' };
const BOB = { id: '2', email: 'bob@example.com' };

const fetchMock = mockFetch();

function CurrentUser() {
  const { data } = useCurrentUser();
  return <p>{data === null ? 'Nobody' : data?.email}</p>;
}

function Private() {
  useQuery({ queryKey: ['private'], queryFn: () => apiGet('/private') });
  return null;
}

it('gives the logged-in user', async () => {
  answerWith(fetchMock, { '/auth/me': { body: ANN } });
  renderWithApi(<CurrentUser />);
  expect(await screen.findByText(ANN.email)).toBeInTheDocument();
});

it('gives null when nobody is logged in', async () => {
  answerWith(fetchMock, { '/auth/me': UNAUTHORIZED });
  renderWithApi(<CurrentUser />);
  expect(await screen.findByText('Nobody')).toBeInTheDocument();
});

it('forgets the user when any request finds the session expired', async () => {
  answerWith(fetchMock, { '/auth/me': { body: ANN }, '/private': {} });
  const client = renderWithApi(<CurrentUser />);
  await screen.findByText(ANN.email);

  answerWith(fetchMock, { '/private': UNAUTHORIZED });
  await client
    .fetchQuery({ queryKey: ['private'], queryFn: () => apiGet('/private') })
    .catch(() => {});
  expect(await screen.findByText('Nobody')).toBeInTheDocument();
});

it('removes the data of the previous user', async () => {
  answerWith(fetchMock, { '/auth/me': { body: ANN } });
  const client = renderWithApi(<CurrentUser />);
  await screen.findByText(ANN.email);
  client.setQueryData(['applications'], ['Data of Ann']);

  await replaceCurrentUser(client, BOB);
  expect(await screen.findByText(BOB.email)).toBeInTheDocument();
  expect(client.getQueryData(['applications'])).toBeUndefined();
});

it('ignores late responses about the previous user', async () => {
  const late: ((response: Response) => void)[] = [];
  fetchMock.mockImplementation(
    () => new Promise<Response>((resolve) => late.push(resolve)),
  );
  const client = renderWithApi(
    <>
      <CurrentUser />
      <Private />
    </>,
  );
  await waitFor(() => expect(late).toHaveLength(2));

  await replaceCurrentUser(client, BOB);
  late.forEach((resolve) => resolve(fakeResponse({ body: ANN })));
  // Lets the late responses be handled.
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(screen.getByText(BOB.email)).toBeInTheDocument();
  expect(client.getQueryData(['private'])).toBeUndefined();
});
