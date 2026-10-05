import type { Profile } from '@/features/auth';
import type { Tables } from '@/types/database.types';

import type { BoardMember, CardAssignee } from '../types';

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
