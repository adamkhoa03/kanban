import type { LabelColor } from '@/components/ui/label-colors';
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
