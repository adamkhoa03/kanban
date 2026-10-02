import { byPosition } from '@/features/board-dnd/position';
// Deep imports on purpose: the cards and lists barrels will also carry hooks
// that depend on boardQueries, and going through them would form a cycle
import { toCard } from '@/features/cards/api/cards.api';
import { toList } from '@/features/lists/api/lists.api';
import { ApiError } from '@/lib/api-error';
import { supabase } from '@/lib/supabase';
import type { Tables } from '@/types/database.types';

import type { Board, BoardDetail } from '../types';

export function toBoard(row: Tables<'boards'>): Board {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    name: row.name,
    bg: row.bg,
  };
}

export const boardsApi = {
  async list(): Promise<Board[]> {
    const { data, error } = await supabase
      .from('boards')
      .select('*')
      .order('name');
    if (error) throw new ApiError(error.code, error.message);
    return data.map(toBoard);
  },

  async getById(boardId: string): Promise<BoardDetail> {
    const { data, error } = await supabase
      .from('boards')
      .select('*, lists(*), cards(*)')
      .eq('id', boardId)
      .single();
    if (error) throw new ApiError(error.code, error.message);
    return {
      ...toBoard(data),
      lists: data.lists.map(toList).sort(byPosition),
      cards: data.cards.map(toCard),
    };
  },
};
