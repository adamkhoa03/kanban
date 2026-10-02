import { useMemo } from 'react';
import { Link, useParams } from 'react-router';

import { paths } from '@/app/paths';
import { Header } from '@/components/layout/Header';
import { useBoard } from '@/features/boards';
import { cardsByList } from '@/features/cards';
import { CardItem } from '@/features/cards/components/CardItem';
import { ListColumn } from '@/features/lists/components/ListColumn';

export function Component() {
  // The route loader already rejected a missing id
  const { boardId } = useParams<'boardId'>();
  const { board } = useBoard(boardId!);
  const groups = useMemo(() => cardsByList(board.cards), [board.cards]);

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
      <main className="flex min-h-0 flex-1 gap-3 overflow-x-auto p-3">
        {board.lists.map((list) => {
          const cards = groups.get(list.id) ?? [];
          return (
            <ListColumn key={list.id} list={list} count={cards.length}>
              {cards.map((card) => (
                <CardItem key={card.id} card={card} />
              ))}
            </ListColumn>
          );
        })}
      </main>
    </div>
  );
}
