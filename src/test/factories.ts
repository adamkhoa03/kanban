import type { Profile } from '@/features/auth';
import type { BoardDetail } from '@/features/boards';
import type { Card } from '@/features/cards';
import type { Checklist, ChecklistItem } from '@/features/checklists';
import type { Label } from '@/features/labels';
import type { List } from '@/features/lists';
import type { BoardMember } from '@/features/members';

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
    labels: [],
    cardLabels: [],
    members: [],
    cardAssignees: [],
    checklists: [],
    checklistItems: [],
    ...overrides,
  };
}

export function buildLabel(overrides: Partial<Label> = {}): Label {
  return {
    id: nextId('label'),
    boardId: 'board-1',
    name: 'Bug',
    color: 'tomato',
    ...overrides,
  };
}

export function buildProfile(overrides: Partial<Profile> = {}): Profile {
  return {
    id: nextId('user'),
    displayName: 'Demo User',
    avatarUrl: null,
    ...overrides,
  };
}

export function buildMember(overrides: Partial<BoardMember> = {}): BoardMember {
  const profile = overrides.profile ?? buildProfile();
  return {
    boardId: 'board-1',
    userId: profile.id,
    role: 'member',
    profile,
    ...overrides,
  };
}

export function buildChecklist(overrides: Partial<Checklist> = {}): Checklist {
  return {
    id: nextId('checklist'),
    cardId: 'card-1',
    title: 'Checklist',
    position: 'a0',
    ...overrides,
  };
}

export function buildChecklistItem(
  overrides: Partial<ChecklistItem> = {},
): ChecklistItem {
  return {
    id: nextId('item'),
    checklistId: 'checklist-1',
    text: 'Write spec',
    done: false,
    position: 'a0',
    ...overrides,
  };
}
