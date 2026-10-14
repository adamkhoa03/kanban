import type { LabelColor } from '@/components/ui/label-colors';
import type { BoardDetail } from '@/features/boards';

import type { CardLabel, Label } from './types';

const byName = (a: Label, b: Label) => a.name.localeCompare(b.name);

const sameLink = (a: CardLabel, b: CardLabel) =>
  a.cardId === b.cardId && a.labelId === b.labelId;

// The id is assigned here so the optimistic row and the stored row match
export function newLabel(
  boardId: string,
  name: string,
  color: LabelColor,
): Label {
  return { id: crypto.randomUUID(), boardId, name, color };
}

export function upsertLabel(board: BoardDetail, label: Label): BoardDetail {
  const exists = board.labels.some((existing) => existing.id === label.id);
  const labels = exists
    ? board.labels.map((existing) =>
        existing.id === label.id ? label : existing,
      )
    : [...board.labels, label];
  return { ...board, labels: labels.sort(byName) };
}

// Its links to cards go with it, as the database cascade does
export function removeLabel(board: BoardDetail, labelId: string): BoardDetail {
  return {
    ...board,
    labels: board.labels.filter((label) => label.id !== labelId),
    cardLabels: board.cardLabels.filter((link) => link.labelId !== labelId),
  };
}

// Idempotent, so a realtime echo of our own write changes nothing
export function attachLabel(board: BoardDetail, link: CardLabel): BoardDetail {
  if (board.cardLabels.some((existing) => sameLink(existing, link))) {
    return board;
  }
  return { ...board, cardLabels: [...board.cardLabels, link] };
}

export function detachLabel(board: BoardDetail, link: CardLabel): BoardDetail {
  return {
    ...board,
    cardLabels: board.cardLabels.filter(
      (existing) => !sameLink(existing, link),
    ),
  };
}
