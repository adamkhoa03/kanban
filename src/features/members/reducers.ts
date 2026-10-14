import type { BoardDetail } from '@/features/boards';

import type { CardAssignee, MemberRef } from './types';

const sameLink = (a: CardAssignee, b: CardAssignee) =>
  a.cardId === b.cardId && a.userId === b.userId;

// Idempotent, so a realtime echo of our own write changes nothing
export function assignCard(
  board: BoardDetail,
  link: CardAssignee,
): BoardDetail {
  if (board.cardAssignees.some((existing) => sameLink(existing, link))) {
    return board;
  }
  return { ...board, cardAssignees: [...board.cardAssignees, link] };
}

export function unassignCard(
  board: BoardDetail,
  link: CardAssignee,
): BoardDetail {
  return {
    ...board,
    cardAssignees: board.cardAssignees.filter(
      (existing) => !sameLink(existing, link),
    ),
  };
}

export function removeMember(
  board: BoardDetail,
  { userId }: MemberRef,
): BoardDetail {
  return {
    ...board,
    members: board.members.filter((member) => member.userId !== userId),
  };
}
