import { Plus, SquareKanban } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { paths } from '@/app/paths';
import { Header } from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import { isLabelColor, solidColorClasses } from '@/components/ui/label-colors';
import { UserMenu, useSession } from '@/features/auth';
import {
  CreateBoardDialog,
  newBoard,
  useBoards,
  useCreateBoard,
  useWorkspace,
  type BoardFormInput,
} from '@/features/boards';
import { cn } from '@/lib/utils';

export function Component() {
  const { boards } = useBoards();
  const { workspace } = useWorkspace();
  const { user } = useSession();
  const create = useCreateBoard();
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);

  const onCreate = (form: BoardFormInput) => {
    const board = newBoard(workspace, form, user.id);
    create.mutate(board, {
      onSuccess: () => void navigate(paths.board(board.id)),
    });
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <Header>
        <span className="text-base font-medium">{workspace.name}</span>
        <div className="ml-auto flex items-center gap-2">
          <UserMenu />
        </div>
      </Header>
      <main className="flex flex-col gap-4 p-6 max-md:p-4">
        <h1 className="text-xl font-semibold">Boards</h1>
        {boards.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-text-muted">
            <SquareKanban className="size-6" />
            <p className="text-md">No boards yet</p>
            <Button variant="secondary" onClick={() => setCreating(true)}>
              Create board
            </Button>
          </div>
        ) : (
          <ul className="grid grid-cols-[repeat(auto-fill,240px)] gap-3 max-md:grid-cols-1">
            {boards.map((board) => (
              <li key={board.id}>
                <Link
                  to={paths.board(board.id)}
                  className={cn(
                    'focus-ring flex h-30 w-60 flex-col justify-end rounded-lg p-3 text-md font-medium transition-colors duration-120 ease-out max-md:w-full',
                    board.bg && isLabelColor(board.bg)
                      ? solidColorClasses[board.bg]
                      : 'bg-gray-3 text-text hover:bg-gray-4',
                  )}
                >
                  {board.name}
                </Link>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => setCreating(true)}
                className="focus-ring flex h-30 w-60 items-center justify-center gap-1.5 rounded-lg border border-dashed border-gray-7 text-base text-text-muted transition-colors duration-120 ease-out hover:bg-gray-2 hover:text-text max-md:w-full [&_svg]:size-4"
              >
                <Plus />
                New board
              </button>
            </li>
          </ul>
        )}
      </main>
      <CreateBoardDialog
        open={creating}
        onOpenChange={setCreating}
        onCreate={onCreate}
        pending={create.isPending}
      />
    </div>
  );
}
