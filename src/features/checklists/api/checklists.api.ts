import { ApiError } from '@/lib/api-error';
import { supabase } from '@/lib/supabase';
import type { Tables } from '@/types/database.types';

import type {
  Checklist,
  ChecklistItem,
  RenameChecklistInput,
  UpdateChecklistItemInput,
} from '../types';

export function toChecklist(row: Tables<'checklists'>): Checklist {
  return {
    id: row.id,
    cardId: row.card_id,
    title: row.title,
    position: row.position,
  };
}

export function toChecklistItem(row: Tables<'checklist_items'>): ChecklistItem {
  return {
    id: row.id,
    checklistId: row.checklist_id,
    text: row.text,
    done: row.done,
    position: row.position,
  };
}

// Ids come from the caller, so the optimistic rows and the stored rows match
export const checklistsApi = {
  async create(checklist: Checklist): Promise<void> {
    const { error } = await supabase.from('checklists').insert({
      id: checklist.id,
      card_id: checklist.cardId,
      title: checklist.title,
      position: checklist.position,
    });
    if (error) throw new ApiError(error.code, error.message);
  },

  async rename({ checklistId, title }: RenameChecklistInput): Promise<void> {
    const { error } = await supabase
      .from('checklists')
      .update({ title })
      .eq('id', checklistId);
    if (error) throw new ApiError(error.code, error.message);
  },

  // Items go with it through the foreign key cascade
  async remove(checklistId: string): Promise<void> {
    const { error } = await supabase
      .from('checklists')
      .delete()
      .eq('id', checklistId);
    if (error) throw new ApiError(error.code, error.message);
  },

  async createItem(item: ChecklistItem): Promise<void> {
    const { error } = await supabase.from('checklist_items').insert({
      id: item.id,
      checklist_id: item.checklistId,
      text: item.text,
      done: item.done,
      position: item.position,
    });
    if (error) throw new ApiError(error.code, error.message);
  },

  async updateItem({ itemId, ...patch }: UpdateChecklistItemInput) {
    const { error } = await supabase
      .from('checklist_items')
      .update(patch)
      .eq('id', itemId);
    if (error) throw new ApiError(error.code, error.message);
  },

  async removeItem(itemId: string): Promise<void> {
    const { error } = await supabase
      .from('checklist_items')
      .delete()
      .eq('id', itemId);
    if (error) throw new ApiError(error.code, error.message);
  },
};
