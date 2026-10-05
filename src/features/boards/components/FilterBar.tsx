import { ChevronDown, Search } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';

import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Chip } from '@/components/ui/chip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { swatchColorClasses } from '@/components/ui/label-colors';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { useUiStore } from '@/stores/ui.store';

import { countActiveFilters } from '../filters';
import {
  DUE_FILTERS,
  type BoardSearch,
  type DueFilter,
  type SetBoardSearch,
} from '../hooks/useBoardSearch';
import type { BoardDetail } from '../types';

const DUE_LABELS: Record<DueFilter, string> = {
  overdue: 'Overdue',
  today: 'Due today',
  week: 'Due in 7 days',
};

type FilterBarProps = {
  board: BoardDetail;
  search: BoardSearch;
  setSearch: SetBoardSearch;
  // Cards left on the board
  matched: number;
};

// The 40px bar under the header (DESIGN section 6.3): search, a picker per
// facet, a chip per choice, the count. Every change replaces the history
// entry, so Back leaves the board rather than undoing a tick.
export function FilterBar({
  board,
  search,
  setSearch,
  matched,
}: FilterBarProps) {
  const set = (patch: Partial<BoardSearch>) =>
    setSearch(patch, { replace: true });
  const toggle = (facet: 'label' | 'assignee', id: string, on: boolean) =>
    set({
      [facet]: on
        ? [...search[facet], id]
        : search[facet].filter((chosen) => chosen !== id),
    });
  const labelById = new Map(board.labels.map((label) => [label.id, label]));
  const memberById = new Map(
    board.members.map((member) => [member.userId, member]),
  );

  return (
    <div className="flex h-10 shrink-0 items-center gap-2 overflow-x-auto border-b px-3">
      <SearchBox value={search.q ?? ''} onChange={(q) => set({ q })} />
      <FilterPopover label="Label">
        {board.labels.length === 0 && (
          <p className="px-1 py-1 text-text-muted">No labels yet</p>
        )}
        {board.labels.map((label) => (
          <PickRow
            key={label.id}
            checked={search.label.includes(label.id)}
            onCheckedChange={(on) => toggle('label', label.id, on)}
          >
            <span
              className={cn(
                'size-2.5 shrink-0 rounded-full',
                swatchColorClasses[label.color],
              )}
            />
            <span className="truncate">{label.name}</span>
          </PickRow>
        ))}
      </FilterPopover>
      <FilterPopover label="Assignee">
        {board.members.map((member) => {
          const name = member.profile?.displayName ?? 'Member';
          return (
            <PickRow
              key={member.userId}
              checked={search.assignee.includes(member.userId)}
              onCheckedChange={(on) => toggle('assignee', member.userId, on)}
            >
              <Avatar name={name} src={member.profile?.avatarUrl} size={20} />
              <span className="truncate">{name}</span>
            </PickRow>
          );
        })}
      </FilterPopover>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary" size="sm">
            Due
            <ChevronDown />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup
            value={search.due ?? ''}
            onValueChange={(value) => set({ due: value as DueFilter })}
          >
            {DUE_FILTERS.map((due) => (
              <DropdownMenuRadioItem key={due} value={due}>
                {DUE_LABELS[due]}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      {search.label.map((id) => {
        const label = labelById.get(id);
        return (
          label && (
            <Chip
              key={id}
              color={label.color}
              onRemove={() => toggle('label', id, false)}
            >
              {label.name}
            </Chip>
          )
        );
      })}
      {search.assignee.map((id) => {
        const profile = memberById.get(id)?.profile;
        const name = profile?.displayName ?? 'Member';
        return (
          <Chip
            key={id}
            icon={<Avatar name={name} src={profile?.avatarUrl} size={20} />}
            onRemove={() => toggle('assignee', id, false)}
          >
            {name}
          </Chip>
        );
      })}
      {search.due && (
        <Chip onRemove={() => set({ due: undefined })}>
          {DUE_LABELS[search.due]}
        </Chip>
      )}
      {countActiveFilters(search) > 0 && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            set({ label: [], assignee: [], due: undefined, q: undefined })
          }
        >
          Clear
        </Button>
      )}
      <span className="ml-auto shrink-0 text-xs text-text-muted tabular-nums">
        {matched} {matched === 1 ? 'card' : 'cards'}
      </span>
    </div>
  );
}

type SearchBoxProps = {
  value: string;
  onChange: (value: string) => void;
};

// Title search; "/" lands here through the ui store, Escape clears and leaves
function SearchBox({ value, onChange }: SearchBoxProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const request = useUiStore((state) => state.searchFocusRequest);
  const settle = useUiStore((state) => state.settleSearchFocus);

  useEffect(() => {
    if (request === 0) return;
    inputRef.current?.focus();
    settle();
  }, [request, settle]);

  return (
    <Input
      ref={inputRef}
      size="sm"
      aria-label="Search cards"
      placeholder="Search cards"
      startSlot={<Search />}
      className="w-60 shrink-0"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        onChange('');
        event.currentTarget.blur();
      }}
    />
  );
}

type FilterPopoverProps = {
  label: string;
  children: ReactNode;
};

function FilterPopover({ label, children }: FilterPopoverProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary" size="sm">
          {label}
          <ChevronDown />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="flex flex-col gap-1">
        {children}
      </PopoverContent>
    </Popover>
  );
}

type PickRowProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  children: ReactNode;
};

// A tickable row, the same as the pickers in the card detail
function PickRow({ checked, onCheckedChange, children }: PickRowProps) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-base hover:bg-gray-3">
      <Checkbox
        checked={checked}
        onCheckedChange={(next) => onCheckedChange(next === true)}
      />
      {children}
    </label>
  );
}
