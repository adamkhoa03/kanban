import type { Profile } from '@/features/auth';
import type { Card } from '@/features/cards';
import type { Label } from '@/features/labels';

import type { BoardDetail } from './types';

// What a card shows on its face besides the title
export type CardMeta = {
  labels: Label[];
  assignees: Profile[];
  checklist: { done: number; total: number } | null;
};

// Indexes the board once so every card's meta is a lookup, not a scan
export function cardMetaLookup(board: BoardDetail) {
  const labelById = new Map(board.labels.map((label) => [label.id, label]));
  const profileByUser = new Map(
    board.members.flatMap((member) =>
      member.profile ? [[member.userId, member.profile] as const] : [],
    ),
  );

  const labels = new Map<string, Label[]>();
  for (const { cardId, labelId } of board.cardLabels) {
    const label = labelById.get(labelId);
    if (label) labels.set(cardId, [...(labels.get(cardId) ?? []), label]);
  }

  const assignees = new Map<string, Profile[]>();
  for (const { cardId, userId } of board.cardAssignees) {
    const profile = profileByUser.get(userId);
    if (profile)
      assignees.set(cardId, [...(assignees.get(cardId) ?? []), profile]);
  }

  const cardOfChecklist = new Map(
    board.checklists.map((checklist) => [checklist.id, checklist.cardId]),
  );
  const progress = new Map<string, { done: number; total: number }>();
  for (const item of board.checklistItems) {
    const cardId = cardOfChecklist.get(item.checklistId);
    if (!cardId) continue;
    const current = progress.get(cardId) ?? { done: 0, total: 0 };
    progress.set(cardId, {
      done: current.done + (item.done ? 1 : 0),
      total: current.total + 1,
    });
  }

  return (card: Card): CardMeta => ({
    labels: labels.get(card.id) ?? [],
    assignees: assignees.get(card.id) ?? [],
    checklist: progress.get(card.id) ?? null,
  });
}
