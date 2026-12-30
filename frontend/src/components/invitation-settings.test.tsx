import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  answerWith,
  type FakeResponse,
  mockFetch,
  renderWithApi,
} from '@/test-utils';
import { InvitationSettings } from './invitation-settings';

const DATES = {
  createdAt: '2027-01-01T12:00:00.000Z',
  expiresAt: '2027-01-08T12:00:00.000Z',
};
const FOR_ANN = { id: '1', email: 'ann@example.com', ...DATES };
const FOR_ANYONE = { id: '2', email: null, ...DATES };
const LINK = 'http://localhost:3000/signup#token=secret';
const CREATED = { status: 201, body: { ...FOR_ANYONE, link: LINK } };

const fetchMock = mockFetch();

function renderSettings(
  pending: object[],
  responses: Record<string, FakeResponse> = {},
) {
  answerWith(fetchMock, {
    'GET /invitations': { body: pending },
    ...responses,
  });
  renderWithApi(<InvitationSettings />);
  return userEvent.setup();
}

function createButton() {
  return screen.getByRole('button', { name: 'Create invitation' });
}

it('lists the pending invitations', async () => {
  renderSettings([FOR_ANN, FOR_ANYONE]);
  const [first, second] = await screen.findAllByRole('listitem');
  expect(first).toHaveTextContent('ann@example.com');
  expect(first).toHaveTextContent('valid until 8 Jan 2027');
  expect(second).toHaveTextContent('Anyone with the link');
});

it('tells when there are none', async () => {
  renderSettings([]);
  expect(await screen.findByText(/no pending/)).toBeInTheDocument();
});

it('creates an invitation, shows its link and updates the list', async () => {
  const user = renderSettings([], { 'POST /invitations': CREATED });
  await screen.findByText(/no pending/);
  answerWith(fetchMock, {
    'GET /invitations': { body: [FOR_ANYONE] },
    'POST /invitations': CREATED,
  });
  await user.click(createButton());

  expect(await screen.findByLabelText(/Invitation link/)).toHaveValue(LINK);
  expect(await screen.findByText('Anyone with the link')).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledWith(
    '/api/invitations',
    expect.objectContaining({ method: 'POST', body: '{"email":null}' }),
  );
});

it('refuses an invalid email without sending it', async () => {
  const user = renderSettings([]);
  await user.type(screen.getByLabelText(/Email/), 'ann@example');
  await user.click(createButton());
  expect(screen.getByLabelText(/Email/)).toBeInvalid();
});

it('warns that a new invitation replaces the earlier one', async () => {
  const user = renderSettings([FOR_ANN, FOR_ANYONE]);
  await screen.findAllByRole('listitem');
  expect(screen.queryByText(/already invited/)).not.toBeInTheDocument();
  await user.type(screen.getByLabelText(/Email/), 'Ann@Example.com');
  expect(screen.getByText(/already invited/)).toBeInTheDocument();
});

it('revokes an invitation and hides its link', async () => {
  const user = renderSettings([FOR_ANYONE], {
    'POST /invitations': CREATED,
    'DELETE /invitations/2': { status: 204 },
  });
  await user.click(createButton());
  await screen.findByLabelText(/Invitation link/);

  answerWith(fetchMock, {
    'GET /invitations': { body: [] },
    'DELETE /invitations/2': { status: 204 },
  });
  await user.click(await screen.findByRole('button', { name: 'Revoke' }));
  expect(await screen.findByText(/no pending/)).toBeInTheDocument();
  await waitFor(() =>
    expect(screen.queryByLabelText(/Invitation link/)).not.toBeInTheDocument(),
  );
});

it('updates the list when the invitation was just used', async () => {
  const user = renderSettings([FOR_ANN]);
  const revoke = await screen.findByRole('button', { name: 'Revoke' });
  answerWith(fetchMock, {
    'GET /invitations': { body: [] },
    'DELETE /invitations/1': {
      status: 404,
      body: { code: 'not_found', message: 'Not found' },
    },
  });
  await user.click(revoke);
  expect(await screen.findByRole('alert')).toHaveTextContent('Not found');
  expect(await screen.findByText(/no pending/)).toBeInTheDocument();
});
