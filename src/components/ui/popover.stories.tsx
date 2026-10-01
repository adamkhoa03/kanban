import type { Meta, StoryObj } from '@storybook/react-vite';
import { Search, Tag } from 'lucide-react';

import { Button } from './button';
import { Input } from './input';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

type DemoProps = {
  defaultOpen?: boolean;
  wide?: boolean;
  triggerDisabled?: boolean;
};

function LabelPicker({ defaultOpen, wide, triggerDisabled }: DemoProps) {
  return (
    <Popover defaultOpen={defaultOpen}>
      <PopoverTrigger asChild>
        <Button variant="secondary" icon={<Tag />} disabled={triggerDisabled}>
          Labels
        </Button>
      </PopoverTrigger>
      <PopoverContent className={wide ? 'w-80' : undefined}>
        <div className="flex flex-col gap-2">
          <Input size="sm" placeholder="Search labels" startSlot={<Search />} />
          <p className="px-1 text-sm text-text-muted">No labels yet</p>
        </div>
      </PopoverContent>
    </Popover>
  );
}

const meta = {
  title: 'UI/Popover',
  component: LabelPicker,
} satisfies Meta<typeof LabelPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Open: Story = {
  args: { defaultOpen: true },
};

export const Wide: Story = {
  args: { defaultOpen: true, wide: true },
};

export const DisabledTrigger: Story = {
  args: { triggerDisabled: true },
};

export const Dark: Story = {
  args: { defaultOpen: true },
  globals: { theme: 'dark' },
};
