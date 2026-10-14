import type { BoardRole } from '@/features/members';

import type { Invite } from './types';

const WEEK = 7 * 24 * 60 * 60 * 1000;

// The expiry here is only shown until the refetch; the database sets the real one
export function newInvite(
  boardId: string,
  role: BoardRole,
  createdBy: string,
): Invite {
  return {
    id: crypto.randomUUID(),
    boardId,
    role,
    createdBy,
    expiresAt: new Date(Date.now() + WEEK).toISOString(),
  };
}

export function addInvite(invites: Invite[], invite: Invite) {
  return invites.some((existing) => existing.id === invite.id)
    ? invites
    : [...invites, invite];
}

export function removeInvite(invites: Invite[], inviteId: string) {
  return invites.filter((invite) => invite.id !== inviteId);
}
