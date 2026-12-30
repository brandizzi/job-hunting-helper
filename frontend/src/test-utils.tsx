import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { makeQueryClient } from './api/query-client';

export interface FakeResponse {
  status?: number;
  headers?: Record<string, string>;
  /** Sent as JSON. Without it, the body is not valid JSON. */
  body?: unknown;
}

/** Imitates the part of a response that the API client uses. */
export function fakeResponse({
  status = 200,
  headers = {},
  body,
}: FakeResponse): Response {
  return {
    status,
    ok: status < 400,
    headers: new Headers(headers),
    json: async () => {
      if (body === undefined) {
        throw new SyntaxError('Unexpected end of JSON input');
      }
      return body;
    },
  } as Response;
}

/** Replaces `fetch` in all tests of a file. */
export function mockFetch(): jest.Mock {
  const mock = jest.fn();
  const original = globalThis.fetch;
  beforeEach(() => {
    mock.mockReset();
    globalThis.fetch = mock;
  });
  afterEach(() => {
    globalThis.fetch = original;
  });
  return mock;
}

/** Renders with the app's own cache and error handling, but no retries. */
export function renderWithApi(ui: ReactNode): QueryClient {
  const client = makeQueryClient();
  client.setDefaultOptions({ queries: { retry: false } });
  render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
  return client;
}

/**
 * Answers each path, such as `/auth/me`, with its own response. The method can
 * be given too, as in `POST /invitations`.
 */
export function answerWith(
  mock: jest.Mock,
  responses: Record<string, FakeResponse>,
): void {
  mock.mockImplementation(async (url: string, { method }: RequestInit) => {
    const path = url.replace('/api', '');
    const response = responses[`${method} ${path}`] ?? responses[path];
    if (!response) {
      throw new Error(`Unexpected request to ${url}`);
    }
    return fakeResponse(response);
  });
}

export const UNAUTHORIZED: FakeResponse = {
  status: 401,
  body: { code: 'unauthorized', message: 'Unauthorized' },
};
