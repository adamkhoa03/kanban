import {
  FilterX,
  LayoutGrid,
  ListFilter,
  Monitor,
  Moon,
  Plus,
  Search,
  Sun,
  type LucideIcon,
} from 'lucide-react';
import type { NavigateFunction } from 'react-router';

import { paths } from '@/app/paths';
import {
  countActiveFilters,
  NO_FILTER,
  type BoardDetail,
  type BoardSearch,
  type SetBoardSearch,
} from '@/features/boards';
import { setTheme } from '@/lib/theme';
import type { useUiStore } from '@/stores/ui.store';

type UiActions = Pick<
  ReturnType<typeof useUiStore.getState>,
  'toggleFilterBar' | 'focusSearch' | 'setAddCardListId'
>;

export type CommandContext = {
  // Set while a board is open
  board?: BoardDetail;
  search?: BoardSearch;
  setSearch: SetBoardSearch;
  ui: UiActions;
  navigate: NavigateFunction;
};

export type CommandGroupId = 'card' | 'board' | 'navigation' | 'theme';

export type Command = {
  id: string;
  label: string;
  group: CommandGroupId;
  icon: LucideIcon;
  // Space separated keys, e.g. "g b"
  shortcut?: string;
  // Left out, the command is always available
  when?: (ctx: CommandContext) => boolean;
  run: (ctx: CommandContext) => void;
};

export const GROUP_LABELS: Record<CommandGroupId, string> = {
  card: 'Card',
  board: 'Board',
  navigation: 'Navigation',
  theme: 'Theme',
};

const onBoard = (ctx: CommandContext) => ctx.board !== undefined;

// The list under focus, if any, so "n" adds where the user is working
function focusedListId() {
  const column = document.activeElement?.closest<HTMLElement>('[data-list-id]');
  return column?.dataset.listId;
}

// One registry for the palette and the shortcuts (ARCHITECTURE section 6).
// Something a user does repeatedly is added here, not bound on its own.
export const commands: Command[] = [
  {
    id: 'card.new',
    label: 'New card',
    group: 'card',
    icon: Plus,
    shortcut: 'n',
    when: (ctx) => Boolean(ctx.board?.lists.length),
    run: (ctx) => {
      const listId = focusedListId() ?? ctx.board?.lists[0]?.id;
      if (listId) ctx.ui.setAddCardListId(listId);
    },
  },
  {
    id: 'board.search',
    label: 'Search cards',
    group: 'board',
    icon: Search,
    shortcut: '/',
    when: onBoard,
    run: (ctx) => ctx.ui.focusSearch(),
  },
  {
    id: 'board.filters',
    label: 'Toggle filters',
    group: 'board',
    icon: ListFilter,
    shortcut: 'f',
    when: onBoard,
    run: (ctx) => ctx.ui.toggleFilterBar(),
  },
  {
    id: 'board.clearFilters',
    label: 'Clear filters',
    group: 'board',
    icon: FilterX,
    when: (ctx) =>
      ctx.search !== undefined && countActiveFilters(ctx.search) > 0,
    run: (ctx) => ctx.setSearch({ ...NO_FILTER, due: undefined, q: undefined }),
  },
  {
    id: 'nav.boards',
    label: 'Go to boards',
    group: 'navigation',
    icon: LayoutGrid,
    shortcut: 'g b',
    run: (ctx) => void ctx.navigate(paths.boards()),
  },
  {
    id: 'theme.light',
    label: 'Light theme',
    group: 'theme',
    icon: Sun,
    run: () => setTheme('light'),
  },
  {
    id: 'theme.dark',
    label: 'Dark theme',
    group: 'theme',
    icon: Moon,
    run: () => setTheme('dark'),
  },
  {
    id: 'theme.system',
    label: 'System theme',
    group: 'theme',
    icon: Monitor,
    run: () => setTheme('system'),
  },
];
