import type { Meta, StoryObj } from '@storybook/react-vite';
import { ListFilter, Monitor, Moon, Plus, Search, Sun } from 'lucide-react';
import { useState } from 'react';

import { Button } from './button';
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from './command';

function Items() {
  return (
    <>
      <CommandGroup heading="Card">
        <CommandItem>
          <Plus />
          New card
          <CommandShortcut keys="n" />
        </CommandItem>
      </CommandGroup>
      <CommandGroup heading="Board">
        <CommandItem>
          <Search />
          Search cards
          <CommandShortcut keys="/" />
        </CommandItem>
        <CommandItem>
          <ListFilter />
          Toggle filters
          <CommandShortcut keys="f" />
        </CommandItem>
      </CommandGroup>
      <CommandGroup heading="Theme">
        <CommandItem>
          <Sun />
          Light theme
        </CommandItem>
        <CommandItem>
          <Moon />
          Dark theme
        </CommandItem>
        <CommandItem disabled>
          <Monitor />
          System theme
        </CommandItem>
      </CommandGroup>
    </>
  );
}

// The list on its own, with cmdk doing the filtering
function Palette() {
  return (
    <Command loop className="w-140">
      <CommandInput placeholder="Type a command or search…" autoFocus />
      <CommandList>
        <CommandEmpty>No results</CommandEmpty>
        <Items />
      </CommandList>
    </Command>
  );
}

const meta = {
  title: 'UI/Command',
  component: Palette,
} satisfies Meta<typeof Palette>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// Click the button to open it the way the app does
export const InDialog: Story = {
  render: function Render() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          Open palette
        </Button>
        <CommandDialog
          open={open}
          onOpenChange={setOpen}
          title="Command palette"
        >
          <Command loop>
            <CommandInput placeholder="Type a command or search…" />
            <CommandList>
              <CommandEmpty>No results</CommandEmpty>
              <Items />
            </CommandList>
          </Command>
        </CommandDialog>
      </>
    );
  },
};

export const Dark: Story = {
  globals: { theme: 'dark' },
};
