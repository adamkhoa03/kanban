import { useCallback, useMemo } from 'react';
import { Link, useParams } from 'react-router';

import { paths } from '@/app/paths';
import { Header } from '@/components/layout/Header';
import { UserMenu, useSession } from '@/features/auth';
import {
  BoardColumn,
  BoardDndContext,
  BoardLists,
  useDragHandlers,
  type BoardActions,
} from '@/features/board-dnd';
import {
  BoardMenu,
  BoardName,
  cardMetaLookup,
  useBoard,
  useBoardSearch,
  useDeleteBoard,
  useRenameBoard,
} from '@/features/boards';
import {
  CardDetailDialog,
  type CardDetailActions,
  useArchiveCard,
  useCreateCard,
  useDeleteCard,
  useMoveCard,
  useRenameCard,
  useUpdateCard,
} from '@/features/cards';
import {
  useAddChecklistItem,
  useCreateChecklist,
  useDeleteChecklist,
  useDeleteChecklistItem,
  useRenameChecklist,
  useUpdateChecklistItem,
} from '@/features/checklists';
import { useAddComment, useDeleteComment } from '@/features/comments';
import {
  useAttachLabel,
  useCreateLabel,
  useDetachLabel,
} from '@/features/labels';
import {
  AddListForm,
  newList,
  useCreateList,
  useDeleteList,
  useMoveList,
  useRenameList,
} from '@/features/lists';
import { useAssignCard, useUnassignCard } from '@/features/members';
import { useInlineEdit } from '@/hooks/useInlineEdit';
import { cn } from '@/lib/utils';

export function Component() {
  // The route loader already rejected a missing id
  const { boardId } = useParams<'boardId'>();
  const { board } = useBoard(boardId!);
  const { user } = useSession();
  const moveCard = useMoveCard(board.id);
  const moveList = useMoveList(board.id);
  const dnd = useDragHandlers({
    board,
    onMove: moveCard.mutateAsync,
    onMoveList: moveList.mutateAsync,
  });

  const renameBoard = useRenameBoard(board.id);
  const deleteBoard = useDeleteBoard();
  const nameEdit = useInlineEdit({
    value: board.name,
    onCommit: (name) => renameBoard.mutate({ boardId: board.id, name }),
  });

  const { search, setSearch } = useBoardSearch();
  const closeCard = useCallback(
    () => setSearch({ card: undefined }, { replace: true }),
    [setSearch],
  );

  const createList = useCreateList(board.id);
  const renameList = useRenameList(board.id);
  const deleteList = useDeleteList(board.id);
  const createCard = useCreateCard(board.id);
  const renameCard = useRenameCard(board.id);
  const archiveCard = useArchiveCard(board.id);
  const deleteCard = useDeleteCard(board.id);
  const createChecklist = useCreateChecklist(board.id);
  const renameChecklist = useRenameChecklist(board.id);
  const deleteChecklist = useDeleteChecklist(board.id);
  const addChecklistItem = useAddChecklistItem(board.id);
  const updateChecklistItem = useUpdateChecklistItem(board.id);
  const deleteChecklistItem = useDeleteChecklistItem(board.id);
  const createLabel = useCreateLabel(board.id);
  const attachLabel = useAttachLabel(board.id);
  const detachLabel = useDetachLabel(board.id);
  const assignCard = useAssignCard(board.id);
  const unassignCard = useUnassignCard(board.id);
  const updateCard = useUpdateCard(board.id);
  const addComment = useAddComment();
  const deleteComment = useDeleteComment();
  const actions: BoardActions & CardDetailActions = {
    renameList: renameList.mutate,
    deleteList: deleteList.mutate,
    createCard: createCard.mutate,
    renameCard: renameCard.mutate,
    archiveCard: (cardId) =>
      archiveCard.mutate({ cardId, archivedAt: new Date().toISOString() }),
    deleteCard: deleteCard.mutate,
    openCard: (cardId) => setSearch({ card: cardId }),
    createChecklist: createChecklist.mutate,
    renameChecklist: renameChecklist.mutate,
    deleteChecklist: deleteChecklist.mutate,
    addChecklistItem: addChecklistItem.mutate,
    updateChecklistItem: updateChecklistItem.mutate,
    deleteChecklistItem: deleteChecklistItem.mutate,
    // Attached only once the label exists, or the link would hit a missing row
    createLabel: (label, attachTo) =>
      createLabel.mutate(label, {
        onSuccess: () =>
          attachLabel.mutate({ cardId: attachTo, labelId: label.id }),
      }),
    attachLabel: attachLabel.mutate,
    detachLabel: detachLabel.mutate,
    assignCard: assignCard.mutate,
    unassignCard: unassignCard.mutate,
    updateCard: updateCard.mutate,
    addComment: addComment.mutate,
    deleteComment: deleteComment.mutate,
  };

  const cardMeta = useMemo(() => cardMetaLookup(board), [board]);
  const empty = dnd.lists.length === 0;

  return (
    <div className="flex h-dvh flex-col">
      <Header>
        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-2 text-base"
        >
          <Link
            to={paths.boards()}
            className="focus-ring rounded-sm text-text-muted transition-colors duration-120 ease-out hover:text-text"
          >
            Boards
          </Link>
          <span aria-hidden className="text-text-muted">
            /
          </span>
          <BoardName name={board.name} edit={nameEdit} />
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <BoardMenu
            board={board}
            onRename={nameEdit.start}
            onDelete={() => deleteBoard.mutate(board.id)}
          />
          <UserMenu />
        </div>
      </Header>
      <BoardDndContext
        active={dnd.active}
        announcements={dnd.announcements}
        handlers={dnd.handlers}
        cardMeta={cardMeta}
      >
        <main
          className={cn(
            'flex min-h-0 flex-1 gap-3 overflow-x-auto p-3',
            empty ? 'items-center justify-center' : 'items-start',
          )}
        >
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
          <AddListForm
            variant={empty ? 'empty' : 'inline'}
            onCreate={(title) => createList.mutate(newList(board, title))}
          />
        </main>
      </BoardDndContext>
      {search.card && (
        <CardDetailDialog
          board={board}
          cardId={search.card}
          cardMeta={cardMeta}
          actions={actions}
          currentUserId={user.id}
          onClose={closeCard}
        />
      )}
    </div>
  );
}
