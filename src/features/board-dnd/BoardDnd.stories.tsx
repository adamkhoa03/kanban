import type { Meta, StoryObj } from '@storybook/react-vite';
import { useMemo, useState } from 'react';

import {
  archiveCard,
  CardDetailDialog,
  type CardDetailActions,
  moveCard,
  removeCard,
  renameCard,
  updateCard,
  upsertCard,
} from '@/features/cards';
import { cardMetaLookup } from '@/features/boards';
import {
  removeChecklist,
  removeChecklistItem,
  renameChecklist,
  updateChecklistItem,
  upsertChecklist,
  upsertChecklistItem,
} from '@/features/checklists';
import { useAddComment, useDeleteComment } from '@/features/comments';
import { attachLabel, detachLabel, upsertLabel } from '@/features/labels';
import { moveList, removeList, renameList } from '@/features/lists';
import { assignCard, unassignCard } from '@/features/members';
import { buildBoardDetail, buildCard, buildList } from '@/test/factories';

import { BoardColumn } from './BoardColumn';
import { BoardDndContext } from './BoardDndContext';
import { BoardLists } from './BoardLists';
import type { BoardActions } from './types';
import { useDragHandlers } from './useDragHandlers';

const todo = buildList({ id: 'todo', title: 'To do', position: 'a0' });
const doing = buildList({ id: 'doing', title: 'Doing', position: 'a1' });
const done = buildList({ id: 'done', title: 'Done', position: 'a2' });

const initialBoard = buildBoardDetail({
  lists: [todo, doing, done],
  cards: [
    buildCard({
      listId: 'todo',
      title: 'Write launch checklist',
      position: 'a0',
    }),
    buildCard({ listId: 'todo', title: 'Fix login redirect', position: 'a1' }),
    buildCard({ listId: 'todo', title: 'Draft release notes', position: 'a2' }),
    buildCard({
      listId: 'doing',
      title: 'Polish drag and drop',
      position: 'a0',
    }),
  ],
});

// Drag cards and columns around, add, rename, archive or delete; everything
// is applied to local state through the same reducers the app uses
function Playground() {
  const [board, setBoard] = useState(initialBoard);
  const [openCardId, setOpenCardId] = useState<string | null>(null);
  // Comments live in the query cache, so they go through the real hooks against the mock
  const addComment = useAddComment();
  const deleteComment = useDeleteComment();
  const cardMeta = useMemo(() => cardMetaLookup(board), [board]);
  const dnd = useDragHandlers({
    board,
    onMove: (input) => setBoard((current) => moveCard(current, input)),
    onMoveList: (input) => setBoard((current) => moveList(current, input)),
  });
  const actions: BoardActions & CardDetailActions = {
    renameList: (input) => setBoard((current) => renameList(current, input)),
    deleteList: (listId) => setBoard((current) => removeList(current, listId)),
    createCard: (card) => setBoard((current) => upsertCard(current, card)),
    renameCard: (input) => setBoard((current) => renameCard(current, input)),
    moveCard: (input) => setBoard((current) => moveCard(current, input)),
    archiveCard: (cardId) =>
      setBoard((current) =>
        archiveCard(current, { cardId, archivedAt: new Date().toISOString() }),
      ),
    restoreCard: (cardId) =>
      setBoard((current) => archiveCard(current, { cardId, archivedAt: null })),
    deleteCard: (cardId) => setBoard((current) => removeCard(current, cardId)),
    openCard: setOpenCardId,
    createChecklist: (checklist) =>
      setBoard((current) => upsertChecklist(current, checklist)),
    renameChecklist: (input) =>
      setBoard((current) => renameChecklist(current, input)),
    deleteChecklist: (checklistId) =>
      setBoard((current) => removeChecklist(current, checklistId)),
    addChecklistItem: (item) =>
      setBoard((current) => upsertChecklistItem(current, item)),
    updateChecklistItem: (input) =>
      setBoard((current) => updateChecklistItem(current, input)),
    deleteChecklistItem: (itemId) =>
      setBoard((current) => removeChecklistItem(current, itemId)),
    createLabel: (label, attachTo) =>
      setBoard((current) =>
        attachLabel(upsertLabel(current, label), {
          cardId: attachTo,
          labelId: label.id,
        }),
      ),
    attachLabel: (link) => setBoard((current) => attachLabel(current, link)),
    detachLabel: (link) => setBoard((current) => detachLabel(current, link)),
    assignCard: (link) => setBoard((current) => assignCard(current, link)),
    unassignCard: (link) => setBoard((current) => unassignCard(current, link)),
    updateCard: (input) => setBoard((current) => updateCard(current, input)),
    addComment: addComment.mutate,
    deleteComment: deleteComment.mutate,
  };

  return (
    <>
      <BoardDndContext
        active={dnd.active}
        announcements={dnd.announcements}
        handlers={dnd.handlers}
        cardMeta={cardMeta}
      >
        <div className="flex h-96 items-start gap-3">
          <BoardLists lists={dnd.lists}>
            {dnd.lists.map((list) => (
              <BoardColumn
                key={list.id}
                list={list}
                cards={dnd.groups.get(list.id) ?? []}
                cardMeta={cardMeta}
                actions={actions}
              />
            ))}
          </BoardLists>
        </div>
      </BoardDndContext>
      {openCardId && (
        <CardDetailDialog
          board={board}
          cardId={openCardId}
          cardMeta={cardMeta}
          actions={actions}
          currentUserId="storybook"
          onClose={() => setOpenCardId(null)}
        />
      )}
    </>
  );
}

const meta = {
  title: 'Board/DragAndDrop',
  component: Playground,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Playground>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Dark: Story = {
  globals: { theme: 'dark' },
};
