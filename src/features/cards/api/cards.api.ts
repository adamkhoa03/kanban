import { ApiError } from '@/lib/api-error';
import { supabase } from '@/lib/supabase';
import type { Tables } from '@/types/database.types';

import type {
  ArchiveCardInput,
  Card,
  MoveCardInput,
  RenameCardInput,
  UpdateCardInput,
} from '../types';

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
  // The id comes from the caller, so the optimistic row and the stored row are the same row
  async create(card: Card): Promise<void> {
    const { error } = await supabase.from('cards').insert({
      id: card.id,
      list_id: card.listId,
      board_id: card.boardId,
      title: card.title,
      position: card.position,
    });
    if (error) throw new ApiError(error.code, error.message);
  },

  async move(input: MoveCardInput): Promise<void> {
    const { error } = await supabase
      .from('cards')
      .update({ list_id: input.listId, position: input.position })
      .eq('id', input.cardId);
    if (error) throw new ApiError(error.code, error.message);
  },

  async rename({ cardId, title }: RenameCardInput): Promise<void> {
    const { error } = await supabase
      .from('cards')
      .update({ title })
      .eq('id', cardId);
    if (error) throw new ApiError(error.code, error.message);
  },

  async update({ cardId, description, dueAt }: UpdateCardInput): Promise<void> {
    const { error } = await supabase
      .from('cards')
      .update({ description, due_at: dueAt })
      .eq('id', cardId);
    if (error) throw new ApiError(error.code, error.message);
  },

  async setArchived({ cardId, archivedAt }: ArchiveCardInput): Promise<void> {
    const { error } = await supabase
      .from('cards')
      .update({ archived_at: archivedAt })
      .eq('id', cardId);
    if (error) throw new ApiError(error.code, error.message);
  },

  async remove(cardId: string): Promise<void> {
    const { error } = await supabase.from('cards').delete().eq('id', cardId);
    if (error) throw new ApiError(error.code, error.message);
  },
  // Rewrites the positions of a whole list in one request. The other columns
  // ride along because an upsert has to carry every required column.
  async reposition(cards: Card[]): Promise<void> {
    const { error } = await supabase.from('cards').upsert(
      cards.map((card) => ({
        id: card.id,
        list_id: card.listId,
        board_id: card.boardId,
        title: card.title,
        position: card.position,
      })),
      { onConflict: 'id' },
    );
    if (error) throw new ApiError(error.code, error.message);
  },
};
