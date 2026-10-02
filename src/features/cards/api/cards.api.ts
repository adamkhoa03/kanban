import type { Tables } from '@/types/database.types';

import type { Card } from '../types';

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
