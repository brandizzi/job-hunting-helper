import { useQuery } from '@tanstack/react-query';
import { ApiError, apiPost, type Schemas } from './client';

/** Tells whether a sign-up link works, and for which email. */
export function useInvitationCheck(token: string) {
  return useQuery({
    queryKey: ['invitation-check', token],
    queryFn: () =>
      apiPost<Schemas['InvitationCheckedDto']>('/invitations/check', { token }),
    // Checked once: signing up checks the invitation again anyway.
    staleTime: Infinity,
    // Signing up must not remove it: the page would check the link again, and
    // say that it has been used.
    meta: { isPublic: true },
  });
}

/** Whether the link itself is the problem, and not the server. */
export function isInvalidInvitation(error: unknown): boolean {
  return error instanceof ApiError && error.code === 'invalid_invitation';
}
