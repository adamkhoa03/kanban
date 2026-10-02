import { Link, useParams } from 'react-router';

import { paths } from '@/app/paths';
import { Header } from '@/components/layout/Header';
import {
  BoardColumn,
  BoardDndContext,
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
  useRenameList,
} from '@/features/lists';
import { cn } from '@/lib/utils';

export function Component() {
  // The route loader already rejected a missing id
  const { boardId } = useParams<'boardId'>();
  const { board } = useBoard(boardId!);
  const move = useMoveCard(board.id);
  const dnd = useDragHandlers({ board, onMove: move.mutateAsync });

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

  const empty = board.lists.length === 0;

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
      </Header>
      <BoardDndContext activeCard={dnd.activeCard} handlers={dnd.handlers}>
        <main
          className={cn(
            'flex min-h-0 flex-1 gap-3 overflow-x-auto p-3',
            empty ? 'items-center justify-center' : 'items-start',
          )}
        >
          {board.lists.map((list) => (
            <BoardColumn
              key={list.id}
              list={list}
              cards={dnd.groups.get(list.id) ?? []}
              actions={actions}
            />
          ))}
          <AddListForm
            variant={empty ? 'empty' : 'inline'}
            onCreate={(title) => createList.mutate(newList(board, title))}
          />
        </main>
      </BoardDndContext>
    </div>
  );
}
