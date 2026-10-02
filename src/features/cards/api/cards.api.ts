import { ApiError } from '@/lib/api-error';
import { supabase } from '@/lib/supabase';
import type { Tables } from '@/types/database.types';

import type { Card, MoveCardInput } from '../types';

// Shared by the board query and realtime payloads, so both produce identical cards
export function toCard(row: Tables<'cards'>): Card {
  return {
    id: row.id,
    listId: row.list_id,
    boardId: row.board_id,
    title: row.title,
    description: row.description,
    dueAt: row.due_at,
    position: row.position,
    archivedAt: row.archived_at,
  };
}

export const cardsApi = {
  async move(input: MoveCardInput): Promise<void> {
    const { error } = await supabase
      .from('cards')
      .update({ list_id: input.listId, position: input.position })
      .eq('id', input.cardId);
    if (error) throw new ApiError(error.code, error.message);
  },
};
