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
