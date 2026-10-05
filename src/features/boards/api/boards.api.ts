import { toProfile } from '@/features/auth/api/profiles.api';
import { byPosition } from '@/features/board-dnd/position';
// Deep imports on purpose: these barrels also carry hooks that depend on
// boardQueries, and going through them would form a cycle
import { toCard } from '@/features/cards/api/cards.api';
import {
  toChecklist,
  toChecklistItem,
} from '@/features/checklists/api/checklists.api';
import { toCardLabel, toLabel } from '@/features/labels/api/labels.api';
import { toList } from '@/features/lists/api/lists.api';
import { toCardAssignee, toMember } from '@/features/members/api/members.api';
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

  // One round trip for everything the board view and the card dialog show;
  // the members' profiles come separately because board_members points at
  // auth.users, which PostgREST cannot embed
  async getById(boardId: string): Promise<BoardDetail> {
    const { data, error } = await supabase
      .from('boards')
      .select(
        '*, lists(*), labels(*), board_members(*), cards(*, card_labels(*), card_assignees(*), checklists(*, checklist_items(*)))',
      )
      .eq('id', boardId)
      .single();
    if (error) throw new ApiError(error.code, error.message);

    const userIds = data.board_members.map((member) => member.user_id);
    const profiles = await supabase
      .from('profiles')
      .select('*')
      .in('id', userIds);
    if (profiles.error)
      throw new ApiError(profiles.error.code, profiles.error.message);
    const profileOf = new Map(
      profiles.data.map((row) => [row.id, toProfile(row)]),
    );

    const checklists = data.cards.flatMap((card) => card.checklists);
    return {
      ...toBoard(data),
      lists: data.lists.map(toList).sort(byPosition),
      cards: data.cards.map(toCard),
      labels: data.labels
        .map(toLabel)
        .sort((a, b) => a.name.localeCompare(b.name)),
      cardLabels: data.cards.flatMap((card) =>
        card.card_labels.map(toCardLabel),
      ),
      members: data.board_members.map((row) =>
        toMember(row, profileOf.get(row.user_id) ?? null),
      ),
      cardAssignees: data.cards.flatMap((card) =>
        card.card_assignees.map(toCardAssignee),
      ),
      checklists: checklists.map(toChecklist).sort(byPosition),
      checklistItems: checklists
        .flatMap((checklist) => checklist.checklist_items)
        .map(toChecklistItem)
        .sort(byPosition),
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
