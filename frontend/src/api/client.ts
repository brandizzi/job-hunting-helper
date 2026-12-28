import type { components } from './schema';

/** The DTOs of the backend, such as `Schemas['UserDto']`. */
export type Schemas = components['schemas'];

/** The messages of each invalid field, such as `links.0.url`. */
export type FieldErrors = Record<string, string[]>;

interface ErrorBody {
  code: string;
  message: string;
  fields?: FieldErrors;
}

/** An error response from the backend (TRD 3.3). */
export class ApiError extends Error {
  /** Stable, unlike the message. */
  readonly code: string;
  readonly fields: FieldErrors;

  constructor(
    readonly status: number,
    body: ErrorBody,
    /** How long to wait before trying again, when the backend says so. */
    readonly secondsToWait?: number,
  ) {
    super(body.message);
    this.name = 'ApiError';
    this.code = body.code;
    this.fields = body.fields ?? {};
  }
}

// Only the query hooks in this folder call the functions below.

export function apiGet<T>(path: string): Promise<T> {
  return send<T>(path, 'GET');
}

export function apiPost<T = void>(path: string, body?: object): Promise<T> {
  return send<T>(path, 'POST', body);
}

export function apiDelete(path: string): Promise<void> {
  return send<void>(path, 'DELETE');
}

async function send<T>(
  path: string,
  method: string,
  body?: object,
): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body && { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  if (!response.ok) {
    throw await readError(response);
  }
  // 204 means "No Content": there is nothing to read.
  return (response.status === 204 ? undefined : await response.json()) as T;
}

async function readError(response: Response): Promise<ApiError> {
  const { status, headers } = response;
  const retryAfter = headers.get('Retry-After');
  const secondsToWait = retryAfter === null ? undefined : Number(retryAfter);
  try {
    const body = (await response.json()) as ErrorBody;
    return new ApiError(status, body, secondsToWait);
  } catch {
    // Not from the backend, but from something in between, such as a proxy.
    const message = `The server answered with status ${status}`;
    return new ApiError(status, { code: 'unknown', message }, secondsToWait);
  }
}
