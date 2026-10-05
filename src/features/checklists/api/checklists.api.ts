import type { Tables } from '@/types/database.types';

import type { Checklist, ChecklistItem } from '../types';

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
