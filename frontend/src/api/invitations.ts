import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiDelete, ApiError, apiGet, apiPost, type Schemas } from './client';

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

const INVITATIONS = ['invitations'];

/** The user's own invitations that can still be used. */
export function useInvitations() {
  return useQuery({
    queryKey: INVITATIONS,
    queryFn: () => apiGet<Schemas['InvitationDto'][]>('/invitations'),
  });
}

/** The result has the link, which cannot be fetched again. */
export function useCreateInvitation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: Schemas['CreateInvitationDto']) =>
      apiPost<Schemas['InvitationCreatedDto']>('/invitations', body),
    onSuccess: () => client.invalidateQueries({ queryKey: INVITATIONS }),
    gcTime: 0,
  });
}

export function useRevokeInvitation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete(`/invitations/${id}`),
    // Also after a failure, since the invitation may have just been used.
    onSettled: () => client.invalidateQueries({ queryKey: INVITATIONS }),
  });
}
