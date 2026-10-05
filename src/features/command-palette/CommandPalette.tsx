import { useQuery } from '@tanstack/react-query';
import { RectangleHorizontal, SquareKanban } from 'lucide-react';
import { Fragment, useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import { paths } from '@/app/paths';
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from '@/components/ui/command';
import { boardQueries, useBoardSearch } from '@/features/boards';
import { useMenuFollowUp } from '@/hooks/useMenuFollowUp';
import { useUiStore } from '@/stores/ui.store';

import {
  commands,
  GROUP_LABELS,
  type CommandContext,
  type CommandGroupId,
} from './commands';
import { useShortcuts } from './useShortcuts';

const GROUP_ORDER: CommandGroupId[] = ['card', 'board', 'navigation', 'theme'];

// Cards of the open board shown for a query, at most
const MAX_CARDS = 20;

// ⌘K: the registry, the cards of the open board and the other boards,
// narrowed as you type (DESIGN section 6.5). Mounted once in the signed-in
// layout; a command runs after the dialog has closed so whatever it opens
// keeps its focus.
export function CommandPalette() {
  const open = useUiStore((state) => state.paletteOpen);
  const setOpen = useUiStore((state) => state.setPaletteOpen);
  const togglePalette = useUiStore((state) => state.togglePalette);
  const toggleFilterBar = useUiStore((state) => state.toggleFilterBar);
  const focusSearch = useUiStore((state) => state.focusSearch);
  const setAddCardListId = useUiStore((state) => state.setAddCardListId);
  const navigate = useNavigate();
  const { boardId } = useParams<'boardId'>();
  const { search, setSearch } = useBoardSearch();
  // Already in the cache while a board is open, so nothing is fetched here
  const board = useQuery({
    ...boardQueries.detail(boardId ?? ''),
    enabled: boardId !== undefined,
  }).data;
  const boards = useQuery({ ...boardQueries.list(), enabled: open }).data;
  const [query, setQuery] = useState('');
  const followUp = useMenuFollowUp();

  const ctx: CommandContext = {
    board: boardId === undefined ? undefined : board,
    search: boardId === undefined ? undefined : search,
    setSearch,
    ui: { toggleFilterBar, focusSearch, setAddCardListId },
    navigate,
  };
  useShortcuts({ ctx, onPalette: togglePalette });

  const needle = query.trim().toLowerCase();
  const matches = (label: string) =>
    needle === '' || label.toLowerCase().includes(needle);
  const run = (action: () => void) => {
    followUp.defer(action)();
    setOpen(false);
  };

  const groups = GROUP_ORDER.map((group) => ({
    group,
    items: commands.filter(
      (command) =>
        command.group === group &&
        (!command.when || command.when(ctx)) &&
        matches(command.label),
    ),
  }));
  const cards =
    needle === '' || !ctx.board
      ? []
      : ctx.board.cards
          .filter((card) => !card.archivedAt && matches(card.title))
          .slice(0, MAX_CARDS);
  const otherBoards = (boards ?? []).filter(
    (candidate) =>
      candidate.id !== boardId && matches(`Open board ${candidate.name}`),
  );
  const listTitle = (listId: string) =>
    ctx.board?.lists.find((list) => list.id === listId)?.title;

  return (
    <CommandDialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery('');
      }}
      title="Command palette"
      onCloseAutoFocus={followUp.onCloseAutoFocus}
    >
      <Command shouldFilter={false} loop>
        <CommandInput
          value={query}
          onValueChange={setQuery}
          placeholder="Type a command or search…"
        />
        <CommandList>
          <CommandEmpty>No results</CommandEmpty>
          {groups.map(({ group, items }) => (
            <Fragment key={group}>
              {(items.length > 0 ||
                (group === 'navigation' && otherBoards.length > 0)) && (
                <CommandGroup heading={GROUP_LABELS[group]}>
                  {items.map((command) => (
                    <CommandItem
                      key={command.id}
                      value={command.id}
                      onSelect={() => run(() => command.run(ctx))}
                    >
                      <command.icon />
                      {command.label}
                      {command.shortcut && (
                        <CommandShortcut keys={command.shortcut} />
                      )}
                    </CommandItem>
                  ))}
                  {group === 'navigation' &&
                    otherBoards.map((candidate) => (
                      <CommandItem
                        key={candidate.id}
                        value={`board:${candidate.id}`}
                        onSelect={() =>
                          run(() => void navigate(paths.board(candidate.id)))
                        }
                      >
                        <SquareKanban />
                        <span className="truncate">
                          Open board {candidate.name}
                        </span>
                      </CommandItem>
                    ))}
                </CommandGroup>
              )}
              {group === 'board' && cards.length > 0 && (
                <CommandGroup heading="Cards">
                  {cards.map((card) => (
                    <CommandItem
                      key={card.id}
                      value={`card:${card.id}`}
                      onSelect={() => run(() => setSearch({ card: card.id }))}
                    >
                      <RectangleHorizontal />
                      <span className="truncate">{card.title}</span>
                      <span className="ml-auto shrink-0 text-xs text-text-muted">
                        {listTitle(card.listId)}
                      </span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </Fragment>
          ))}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
