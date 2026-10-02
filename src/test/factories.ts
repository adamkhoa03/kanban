import type { BoardDetail } from '@/features/boards';
import type { Card } from '@/features/cards';
import type { List } from '@/features/lists';

// Builders for stories and tests; every field has a sensible value, override what matters

let sequence = 0;
const nextId = (prefix: string) => `${prefix}-${++sequence}`;

export function buildList(overrides: Partial<List> = {}): List {
  return {
    id: nextId('list'),
    boardId: 'board-1',
    title: 'To do',
    position: 'a0',
    ...overrides,
  };
}

export function buildCard(overrides: Partial<Card> = {}): Card {
  return {
    id: nextId('card'),
    listId: 'list-1',
    boardId: 'board-1',
    title: 'Write launch checklist',
    description: null,
    dueAt: null,
    position: 'a0',
    archivedAt: null,
    ...overrides,
  };
}

export function buildBoardDetail(
  overrides: Partial<BoardDetail> = {},
): BoardDetail {
  return {
    id: 'board-1',
    workspaceId: 'workspace-1',
    name: 'Product launch',
    bg: null,
    lists: [],
    cards: [],
    ...overrides,
  };
}
