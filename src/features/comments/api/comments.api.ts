import { ApiError } from '@/lib/api-error';
import { supabase } from '@/lib/supabase';
import type { Tables } from '@/types/database.types';

import type { Comment } from '../types';

export function toComment(row: Tables<'comments'>): Comment {
  return {
    id: row.id,
    cardId: row.card_id,
    authorId: row.author_id,
    body: row.body,
    createdAt: row.created_at,
  };
}

export const commentsApi = {
  // Oldest first, the way a conversation reads
  async list(cardId: string): Promise<Comment[]> {
    const { data, error } = await supabase
      .from('comments')
      .select('*')
      .eq('card_id', cardId)
      .order('created_at');
    if (error) throw new ApiError(error.code, error.message);
    return data.map(toComment);
  },

  // Id and time come from the caller, so the optimistic row and the stored row match
  async create(comment: Comment): Promise<void> {
    const { error } = await supabase.from('comments').insert({
      id: comment.id,
      card_id: comment.cardId,
      author_id: comment.authorId,
      body: comment.body,
      created_at: comment.createdAt,
    });
    if (error) throw new ApiError(error.code, error.message);
  },

  async remove(commentId: string): Promise<void> {
    const { error } = await supabase
      .from('comments')
      .delete()
      .eq('id', commentId);
    if (error) throw new ApiError(error.code, error.message);
  },
};
