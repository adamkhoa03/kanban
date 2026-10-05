import { Link, useParams } from 'react-router';

import { paths } from '@/app/paths';
import { Header } from '@/components/layout/Header';
import { UserMenu } from '@/features/auth';
import {
  BoardColumn,
  BoardDndContext,
  BoardLists,
  useDragHandlers,
  type BoardActions,
} from '@/features/board-dnd';
import { useBoard } from '@/features/boards';
import {
  useArchiveCard,
  useCreateCard,
  useDeleteCard,
  useMoveCard,
  useRenameCard,
} from '@/features/cards';
import {
  AddListForm,
  newList,
  useCreateList,
  useDeleteList,
  useMoveList,
  useRenameList,
} from '@/features/lists';
import { cn } from '@/lib/utils';

export function Component() {
  // The route loader already rejected a missing id
  const { boardId } = useParams<'boardId'>();
  const { board } = useBoard(boardId!);
  const moveCard = useMoveCard(board.id);
  const moveList = useMoveList(board.id);
  const dnd = useDragHandlers({
    board,
    onMove: moveCard.mutateAsync,
    onMoveList: moveList.mutateAsync,
  });

  const createList = useCreateList(board.id);
  const renameList = useRenameList(board.id);
  const deleteList = useDeleteList(board.id);
  const createCard = useCreateCard(board.id);
  const renameCard = useRenameCard(board.id);
  const archiveCard = useArchiveCard(board.id);
  const deleteCard = useDeleteCard(board.id);
  const actions: BoardActions = {
    renameList: renameList.mutate,
    deleteList: deleteList.mutate,
    createCard: createCard.mutate,
    renameCard: renameCard.mutate,
    archiveCard: (cardId) =>
      archiveCard.mutate({ cardId, archivedAt: new Date().toISOString() }),
    deleteCard: deleteCard.mutate,
  };

  const empty = dnd.lists.length === 0;

  return (
    <div className="flex h-dvh flex-col">
      <Header>
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-base"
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
          <h1 className="font-medium">{board.name}</h1>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <UserMenu />
        </div>
      </Header>
      <BoardDndContext
        active={dnd.active}
        announcements={dnd.announcements}
        handlers={dnd.handlers}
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
    </div>
  );
}
