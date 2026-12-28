import { fakeResponse, mockFetch } from '@/test-utils';
import { apiDelete, ApiError, apiGet, apiPost } from './client';

const fetchMock = mockFetch();

async function errorOf(request: Promise<unknown>): Promise<ApiError> {
  const error: unknown = await request.catch((reason: unknown) => reason);
  expect(error).toBeInstanceOf(ApiError);
  return error as ApiError;
}

it('reads JSON', async () => {
  fetchMock.mockResolvedValue(fakeResponse({ body: { id: 'ann' } }));
  await expect(apiGet('/auth/me')).resolves.toEqual({ id: 'ann' });
  expect(fetchMock).toHaveBeenCalledWith('/api/auth/me', { method: 'GET' });
});

it('sends JSON', async () => {
  fetchMock.mockResolvedValue(fakeResponse({ status: 201, body: { id: '1' } }));
  await expect(apiPost('/invitations', { email: null })).resolves.toEqual({
    id: '1',
  });
  expect(fetchMock).toHaveBeenCalledWith('/api/invitations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"email":null}',
  });
});

it('accepts responses without content', async () => {
  fetchMock.mockResolvedValue(fakeResponse({ status: 204 }));
  await expect(apiPost('/auth/logout')).resolves.toBeUndefined();
  await expect(apiDelete('/invitations/1')).resolves.toBeUndefined();
  expect(fetchMock).toHaveBeenLastCalledWith('/api/invitations/1', {
    method: 'DELETE',
  });
});

it('gives the code, message and fields of an error', async () => {
  const body = {
    code: 'invalid_fields',
    message: 'Some fields are invalid',
    fields: { email: ['email must be an email'] },
  };
  fetchMock.mockResolvedValue(fakeResponse({ status: 400, body }));
  expect(await errorOf(apiPost('/auth/login', {}))).toMatchObject({
    status: 400,
    ...body,
    secondsToWait: undefined,
  });
});

it('tells how long to wait', async () => {
  fetchMock.mockResolvedValue(
    fakeResponse({
      status: 429,
      headers: { 'Retry-After': '8' },
      body: { code: 'too_many_attempts', message: 'Wait' },
    }),
  );
  expect(await errorOf(apiPost('/auth/login', {}))).toMatchObject({
    secondsToWait: 8,
    fields: {},
  });
});

it('accepts an error that is not from the backend', async () => {
  fetchMock.mockResolvedValue(fakeResponse({ status: 502 }));
  expect(await errorOf(apiGet('/auth/me'))).toMatchObject({
    status: 502,
    code: 'unknown',
    message: 'The server answered with status 502',
  });
});
