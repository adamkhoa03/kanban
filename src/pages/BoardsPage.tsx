import { SquareKanban } from 'lucide-react';
import { Link } from 'react-router';

import { paths } from '@/app/paths';
import { Header } from '@/components/layout/Header';
import { isLabelColor, solidColorClasses } from '@/components/ui/label-colors';
import { UserMenu } from '@/features/auth';
import { useBoards } from '@/features/boards';
import { cn } from '@/lib/utils';

export function Component() {
  const { boards } = useBoards();

  return (
    <div className="flex min-h-dvh flex-col">
      <Header>
        <span className="text-base font-medium">Kanban</span>
        <div className="ml-auto flex items-center gap-2">
          <UserMenu />
        </div>
      </Header>
      <main className="flex flex-col gap-4 p-6">
        <h1 className="text-xl font-semibold">Boards</h1>
        {boards.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-text-muted">
            <SquareKanban className="size-6" />
            <p className="text-md">No boards yet</p>
          </div>
        ) : (
          <ul className="grid grid-cols-[repeat(auto-fill,240px)] gap-3">
            {boards.map((board) => (
              <li key={board.id}>
                <Link
                  to={paths.board(board.id)}
                  className={cn(
                    'focus-ring flex h-30 w-60 flex-col justify-end rounded-lg p-3 text-md font-medium transition-colors duration-120 ease-out',
                    board.bg && isLabelColor(board.bg)
                      ? solidColorClasses[board.bg]
                      : 'bg-gray-3 text-text hover:bg-gray-4',
                  )}
                >
                  {board.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
