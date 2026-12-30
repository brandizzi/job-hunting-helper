import {
  type QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { ApiError, apiGet, apiPost, type Schemas } from './client';

type User = Schemas['UserDto'];

const CURRENT_USER = 'current-user';

/** The data is `null` when nobody is logged in. */
export function useCurrentUser() {
  return useQuery({ queryKey: [CURRENT_USER], queryFn: fetchCurrentUser });
}

export function useLogin() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: Schemas['LoginDto']) =>
      apiPost<User>('/auth/login', body),
    onSuccess: (user) => replaceCurrentUser(client, user),
    // Do not keep the password in memory after the form is closed.
    gcTime: 0,
  });
}

export function useLogout() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => apiPost('/auth/logout'),
    onSuccess: () => replaceCurrentUser(client, null),
  });
}

/** Whether the session is missing or expired. A failed login is not this. */
export function isUnauthorized(error: unknown): boolean {
  return error instanceof ApiError && error.code === 'unauthorized';
}

/** Also removes all other data, which belongs to the previous user. */
export async function replaceCurrentUser(
  client: QueryClient,
  user: User | null,
): Promise<void> {
  // Responses still on their way are about the previous user too.
  await client.cancelQueries();
  client.setQueryData([CURRENT_USER], user);
  client.removeQueries({
    predicate: ({ queryKey }) => queryKey[0] !== CURRENT_USER,
  });
}

async function fetchCurrentUser(): Promise<User | null> {
  try {
    return await apiGet<User>('/auth/me');
  } catch (error) {
    if (isUnauthorized(error)) {
      return null;
    }
    throw error;
  }
}
