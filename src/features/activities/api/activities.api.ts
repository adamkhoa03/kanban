import { ApiError } from '@/lib/api-error';
import { supabase } from '@/lib/supabase';
import type { Tables } from '@/types/database.types';

import type { Activity } from '../types';

export function toActivity(row: Tables<'activities'>): Activity {
  return {
    id: row.id,
    boardId: row.board_id,
    cardId: row.card_id,
    actorId: row.actor_id,
    type: row.type,
    payload:
      row.payload &&
      typeof row.payload === 'object' &&
      !Array.isArray(row.payload)
        ? (row.payload as Record<string, unknown>)
        : {},
    createdAt: row.created_at,
  };
}

// Read only: the database writes these from triggers (ARCHITECTURE section 3)
export const activitiesApi = {
  async listForCard(cardId: string): Promise<Activity[]> {
    const { data, error } = await supabase
      .from('activities')
      .select('*')
      .eq('card_id', cardId)
      .order('created_at');
    if (error) throw new ApiError(error.code, error.message);
    return data.map(toActivity);
  },
};
