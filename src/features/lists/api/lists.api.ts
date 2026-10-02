import { ApiError } from '@/lib/api-error';
import { supabase } from '@/lib/supabase';
import type { Tables } from '@/types/database.types';

import type { List, MoveListInput, RenameListInput } from '../types';

export function toList(row: Tables<'lists'>): List {
  return {
    id: row.id,
    boardId: row.board_id,
    title: row.title,
    position: row.position,
  };
}

export const listsApi = {
  // The id comes from the caller, so the optimistic row and the stored row are the same row
  async create(list: List): Promise<void> {
    const { error } = await supabase.from('lists').insert({
      id: list.id,
      board_id: list.boardId,
      title: list.title,
      position: list.position,
    });
    if (error) throw new ApiError(error.code, error.message);
  },

  async rename({ listId, title }: RenameListInput): Promise<void> {
    const { error } = await supabase
      .from('lists')
      .update({ title })
      .eq('id', listId);
    if (error) throw new ApiError(error.code, error.message);
  },

  async move({ listId, position }: MoveListInput): Promise<void> {
    const { error } = await supabase
      .from('lists')
      .update({ position })
      .eq('id', listId);
    if (error) throw new ApiError(error.code, error.message);
  },

  // Cards go with it through the foreign key cascade
  async remove(listId: string): Promise<void> {
    const { error } = await supabase.from('lists').delete().eq('id', listId);
    if (error) throw new ApiError(error.code, error.message);
  },
  // Rewrites every list position in one request, see cardsApi.reposition
  async reposition(lists: List[]): Promise<void> {
    const { error } = await supabase.from('lists').upsert(
      lists.map((list) => ({
        id: list.id,
        board_id: list.boardId,
        title: list.title,
        position: list.position,
      })),
      { onConflict: 'id' },
    );
    if (error) throw new ApiError(error.code, error.message);
  },
};
