import { Link, useParams } from 'react-router';

import { paths } from '@/app/paths';
import { Header } from '@/components/layout/Header';
import {
  BoardColumn,
  BoardDndContext,
  useDragHandlers,
} from '@/features/board-dnd';
import { useBoard } from '@/features/boards';
import { useMoveCard } from '@/features/cards';

export function Component() {
  // The route loader already rejected a missing id
  const { boardId } = useParams<'boardId'>();
  const { board } = useBoard(boardId!);
  const move = useMoveCard(board.id);
  const dnd = useDragHandlers({ board, onMove: move.mutateAsync });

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
        <main className="flex min-h-0 flex-1 gap-3 overflow-x-auto p-3">
          {board.lists.map((list) => (
            <BoardColumn
              key={list.id}
              list={list}
              cards={dnd.groups.get(list.id) ?? []}
            />
          ))}
        </main>
      </BoardDndContext>
    </div>
  );
}
