import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { ApiError } from './client';
import { isUnauthorized, replaceCurrentUser } from './current-user';

export function makeQueryClient(): QueryClient {
  // When a session expires, any request may be the first to find out. Private
  // pages then send the user to log in.
  const onError = (error: unknown) => {
    if (isUnauthorized(error)) {
      void replaceCurrentUser(client, null);
    }
  };
  const client = new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
    defaultOptions: {
      queries: {
        // Retry once, but not when the request itself was refused.
        retry: (failures, error) =>
          failures < 1 && !(error instanceof ApiError && error.status < 500),
      },
    },
  });
  return client;
}
