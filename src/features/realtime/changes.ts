import type { QueryClient, QueryKey } from '@tanstack/react-query';

import {
  activityQueries,
  toActivity,
  upsertActivity,
  type Activity,
} from '@/features/activities';
import {
  boardQueries,
  toBoard,
  upsertBoard,
  type Board,
  type BoardDetail,
} from '@/features/boards';
import { removeCard, toCard, upsertCard } from '@/features/cards';
import {
  removeChecklist,
  removeChecklistItem,
  toChecklist,
  toChecklistItem,
  upsertChecklist,
  upsertChecklistItem,
} from '@/features/checklists';
import {
  commentQueries,
  removeComment,
  toComment,
  upsertComment,
  type Comment,
} from '@/features/comments';
import {
  attachLabel,
  detachLabel,
  removeLabel,
  toCardLabel,
  toLabel,
  upsertLabel,
} from '@/features/labels';
import { removeList, toList, upsertList } from '@/features/lists';
import { assignCard, toCardAssignee, unassignCard } from '@/features/members';
import type { Tables } from '@/types/database.types';

type BoardTable =
  | 'boards'
  | 'board_members'
  | 'lists'
  | 'cards'
  | 'labels'
  | 'card_labels'
  | 'card_assignees'
  | 'checklists'
  | 'checklist_items'
  | 'comments'
  | 'activities';

type Row = Record<string, unknown>;

// A changed row, as broadcast_board_change sends it (0006_realtime.sql)
export type BoardChange = {
  table: BoardTable;
  operation: 'INSERT' | 'UPDATE' | 'DELETE';
  record: Row | null;
  old_record: Row | null;
};

// Tables cached inside BoardDetail
const DETAIL_TABLES = new Set<BoardTable>([
  'boards',
  'lists',
  'cards',
  'labels',
  'card_labels',
  'card_assignees',
  'checklists',
  'checklist_items',
]);

// The new row, or the old one for a delete
const rowOf = (change: BoardChange) => change.record ?? change.old_record;

// Same reducers as the optimistic writes; all idempotent, so our own echo is a no-op
function applyToDetail(board: BoardDetail, change: BoardChange): BoardDetail {
  const row = rowOf(change);
  if (!row) return board;
  const gone = change.operation === 'DELETE';
  switch (change.table) {
    case 'boards':
      return gone ? board : { ...board, ...toBoard(row as Tables<'boards'>) };
    case 'lists': {
      const list = toList(row as Tables<'lists'>);
      return gone ? removeList(board, list.id) : upsertList(board, list);
    }
    case 'cards': {
      const card = toCard(row as Tables<'cards'>);
      return gone ? removeCard(board, card.id) : upsertCard(board, card);
    }
    case 'labels': {
      const label = toLabel(row as Tables<'labels'>);
      return gone ? removeLabel(board, label.id) : upsertLabel(board, label);
    }
    case 'card_labels': {
      const link = toCardLabel(row as Tables<'card_labels'>);
      return gone ? detachLabel(board, link) : attachLabel(board, link);
    }
    case 'card_assignees': {
      const link = toCardAssignee(row as Tables<'card_assignees'>);
      return gone ? unassignCard(board, link) : assignCard(board, link);
    }
    case 'checklists': {
      const checklist = toChecklist(row as Tables<'checklists'>);
      return gone
        ? removeChecklist(board, checklist.id)
        : upsertChecklist(board, checklist);
    }
    case 'checklist_items': {
      const item = toChecklistItem(row as Tables<'checklist_items'>);
      return gone
        ? removeChecklistItem(board, item.id)
        : upsertChecklistItem(board, item);
    }
    default:
      return board;
  }
}

// Queries that aren't cached are skipped; they load fresh when opened
export function applyChanges(
  queryClient: QueryClient,
  boardId: string,
  changes: BoardChange[],
) {
  const forDetail = changes.filter((change) => DETAIL_TABLES.has(change.table));
  if (forDetail.length > 0) {
    queryClient.setQueryData<BoardDetail>(
      boardQueries.detail(boardId).queryKey,
      (board) => board && forDetail.reduce(applyToDetail, board),
    );
  }

  for (const change of changes) {
    const row = rowOf(change);
    if (!row) continue;
    const gone = change.operation === 'DELETE';
    switch (change.table) {
      case 'boards': {
        const board = toBoard(row as Tables<'boards'>);
        if (!gone) {
          queryClient.setQueryData<Board[]>(
            boardQueries.list().queryKey,
            (boards) => boards && upsertBoard(boards, board),
          );
        }
        break;
      }
      case 'board_members':
        // Members need their profiles, so refetch
        void queryClient.invalidateQueries({
          queryKey: boardQueries.detail(boardId).queryKey,
        });
        break;
      case 'comments': {
        const comment = toComment(row as Tables<'comments'>);
        queryClient.setQueryData<Comment[]>(
          commentQueries.list(comment.cardId).queryKey,
          (comments) =>
            comments &&
            (gone
              ? removeComment(comments, comment.id)
              : upsertComment(comments, comment)),
        );
        break;
      }
      case 'activities': {
        const activity = toActivity(row as Tables<'activities'>);
        if (!activity.cardId) break;
        queryClient.setQueryData<Activity[]>(
          activityQueries.card(activity.cardId).queryKey,
          (activities) => activities && upsertActivity(activities, activity),
        );
        break;
      }
    }
  }
}

// What to refetch when a change can't be applied right away
export function queriesOf(boardId: string, change: BoardChange): QueryKey[] {
  const row = rowOf(change);
  switch (change.table) {
    case 'boards':
      return [
        boardQueries.detail(boardId).queryKey,
        boardQueries.list().queryKey,
      ];
    case 'comments':
      return typeof row?.card_id === 'string'
        ? [commentQueries.list(row.card_id).queryKey]
        : [];
    case 'activities':
      return typeof row?.card_id === 'string'
        ? [activityQueries.card(row.card_id).queryKey]
        : [];
    default:
      return [boardQueries.detail(boardId).queryKey];
  }
}

// The board was deleted, or this user was removed from it
export function closingOf(
  change: BoardChange,
  userId: string,
): 'deleted' | 'removed' | null {
  if (change.operation !== 'DELETE') return null;
  if (change.table === 'boards') return 'deleted';
  if (
    change.table === 'board_members' &&
    change.old_record?.user_id === userId
  ) {
    return 'removed';
  }
  return null;
}
