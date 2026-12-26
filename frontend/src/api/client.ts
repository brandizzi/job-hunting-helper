/** An error response from the backend. */
export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`The server answered with status ${status}`);
    this.name = 'ApiError';
  }
}

/** Reads from the backend. Only the query hooks in this folder call it. */
export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`/api${path}`);
  if (!response.ok) {
    throw new ApiError(response.status);
  }
  return (await response.json()) as T;
}
