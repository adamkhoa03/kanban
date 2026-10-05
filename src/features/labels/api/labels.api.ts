import type { LabelColor } from '@/components/ui/label-colors';
import { ApiError } from '@/lib/api-error';
import { supabase } from '@/lib/supabase';
import type { Tables } from '@/types/database.types';

import type { CardLabel, Label } from '../types';

export function toLabel(row: Tables<'labels'>): Label {
  return {
    id: row.id,
    boardId: row.board_id,
    name: row.name,
    // The column's check constraint only lets these eight through
    color: row.color as LabelColor,
  };
}

export function toCardLabel(row: Tables<'card_labels'>): CardLabel {
  return { cardId: row.card_id, labelId: row.label_id };
}

// Ids come from the caller, so the optimistic row and the stored row match
export const labelsApi = {
  async create(label: Label): Promise<void> {
    const { error } = await supabase.from('labels').insert({
      id: label.id,
      board_id: label.boardId,
      name: label.name,
      color: label.color,
    });
    if (error) throw new ApiError(error.code, error.message);
  },

  async attach({ cardId, labelId }: CardLabel): Promise<void> {
    const { error } = await supabase
      .from('card_labels')
      .insert({ card_id: cardId, label_id: labelId });
    if (error) throw new ApiError(error.code, error.message);
  },

  async detach({ cardId, labelId }: CardLabel): Promise<void> {
    const { error } = await supabase
      .from('card_labels')
      .delete()
      .eq('card_id', cardId)
      .eq('label_id', labelId);
    if (error) throw new ApiError(error.code, error.message);
  },
};
