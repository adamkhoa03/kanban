import { z } from 'zod';

import { ApiError } from '@/lib/api-error';
import { supabase } from '@/lib/supabase';
import type { Tables } from '@/types/database.types';

import type { Invite, InvitePreview } from '../types';

export function toInvite(row: Tables<'invites'>): Invite {
  return {
    id: row.id,
    boardId: row.board_id,
    role: row.role,
    createdBy: row.created_by,
    expiresAt: row.expires_at,
  };
}

export const invitesApi = {
  // Links still valid, oldest first
  async list(boardId: string): Promise<Invite[]> {
    const { data, error } = await supabase
      .from('invites')
      .select('*')
      .eq('board_id', boardId)
      .gt('expires_at', new Date().toISOString())
      .order('created_at');
    if (error) throw new ApiError(error.code, error.message);
    return data.map(toInvite);
  },

  // The id comes from the caller so the link shows right away; the
  // database sets the expiry
  async create(invite: Invite): Promise<void> {
    const { error } = await supabase.from('invites').insert({
      id: invite.id,
      board_id: invite.boardId,
      role: invite.role,
      created_by: invite.createdBy,
    });
    if (error) throw new ApiError(error.code, error.message);
  },

  async revoke(inviteId: string): Promise<void> {
    const { error } = await supabase
      .from('invites')
      .delete()
      .eq('id', inviteId);
    if (error) throw new ApiError(error.code, error.message);
  },

  // null for a link that is malformed, expired or revoked
  async preview(inviteId: string): Promise<InvitePreview | null> {
    if (!z.uuid().safeParse(inviteId).success) return null;
    const { data, error } = await supabase
      .rpc('invite_preview', { invite_id: inviteId })
      .maybeSingle();
    if (error) throw new ApiError(error.code, error.message);
    return (
      data && {
        boardId: data.board_id,
        boardName: data.board_name,
        role: data.role,
        invitedBy: data.invited_by,
        alreadyMember: data.already_member,
      }
    );
  },

  // Returns the board joined
  async accept(inviteId: string): Promise<string> {
    const { data, error } = await supabase.rpc('accept_invite', {
      invite_id: inviteId,
    });
    if (error) throw new ApiError(error.code, error.message);
    return data;
  },
};
