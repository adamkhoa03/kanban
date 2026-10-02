import type { Tables } from '@/types/database.types';

import type { List } from '../types';

export function toList(row: Tables<'lists'>): List {
  return {
    id: row.id,
    boardId: row.board_id,
    title: row.title,
    position: row.position,
  };
}
