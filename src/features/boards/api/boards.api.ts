import { byPosition } from '@/features/board-dnd/position';
// Deep imports on purpose: the cards and lists barrels will also carry hooks
// that depend on boardQueries, and going through them would form a cycle
import { toCard } from '@/features/cards/api/cards.api';
import { toList } from '@/features/lists/api/lists.api';
import { ApiError } from '@/lib/api-error';
import { supabase } from '@/lib/supabase';
import type { Tables } from '@/types/database.types';

import type {
  Board,
  BoardDetail,
  CreateBoardInput,
  RenameBoardInput,
} from '../types';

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

  // The id comes from the caller, so the optimistic tile and the stored row
  // are the same board. Whoever creates a board owns it; the membership
  // policies key on that row.
  async create(input: CreateBoardInput): Promise<void> {
    const board = await supabase.from('boards').insert({
      id: input.id,
      workspace_id: input.workspaceId,
      name: input.name,
      bg: input.bg,
      created_by: input.createdBy,
    });
    if (board.error) throw new ApiError(board.error.code, board.error.message);

    const owner = await supabase
      .from('board_members')
      .insert({ board_id: input.id, user_id: input.createdBy, role: 'owner' });
    if (owner.error) throw new ApiError(owner.error.code, owner.error.message);
  },

  async rename({ boardId, name }: RenameBoardInput): Promise<void> {
    const { error } = await supabase
      .from('boards')
      .update({ name })
      .eq('id', boardId);
    if (error) throw new ApiError(error.code, error.message);
  },

  // Lists, cards and memberships go with it through the cascades
  async remove(boardId: string): Promise<void> {
    const { error } = await supabase.from('boards').delete().eq('id', boardId);
    if (error) throw new ApiError(error.code, error.message);
  },
};
