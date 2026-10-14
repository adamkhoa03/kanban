import type { Profile } from '@/features/auth';
import { ApiError } from '@/lib/api-error';
import { supabase } from '@/lib/supabase';
import type { Tables } from '@/types/database.types';

import type { BoardMember, CardAssignee, MemberRef } from '../types';

export function toMember(
  row: Tables<'board_members'>,
  profile: Profile | null,
): BoardMember {
  return {
    boardId: row.board_id,
    userId: row.user_id,
    role: row.role,
    profile,
  };
}

export function toCardAssignee(row: Tables<'card_assignees'>): CardAssignee {
  return { cardId: row.card_id, userId: row.user_id };
}

export const cardAssigneesApi = {
  async assign({ cardId, userId }: CardAssignee): Promise<void> {
    const { error } = await supabase
      .from('card_assignees')
      .insert({ card_id: cardId, user_id: userId });
    if (error) throw new ApiError(error.code, error.message);
  },

  async unassign({ cardId, userId }: CardAssignee): Promise<void> {
    const { error } = await supabase
      .from('card_assignees')
      .delete()
      .eq('card_id', cardId)
      .eq('user_id', userId);
    if (error) throw new ApiError(error.code, error.message);
  },
};

export const boardMembersApi = {
  // An owner removing someone, or anyone leaving
  async remove({ boardId, userId }: MemberRef): Promise<void> {
    const { error } = await supabase
      .from('board_members')
      .delete()
      .eq('board_id', boardId)
      .eq('user_id', userId);
    if (error) throw new ApiError(error.code, error.message);
  },
};
