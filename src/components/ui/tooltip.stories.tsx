import type { Meta, StoryObj } from '@storybook/react-vite';
import { Ellipsis, ListFilter } from 'lucide-react';

import { Button } from './button';
import { Tooltip } from './tooltip';

const meta = {
  title: 'UI/Tooltip',
  component: Tooltip,
  args: {
    content: 'Toggle filters',
    children: (
      <Button variant="secondary" icon={<ListFilter />}>
        Filter
      </Button>
    ),
  },
  argTypes: {
    side: {
      control: 'inline-radio',
      options: ['top', 'right', 'bottom', 'left'],
    },
  },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithShortcut: Story = {
  args: { shortcut: 'f', defaultOpen: true },
};

export const ChordShortcut: Story = {
  args: {
    content: 'Go to boards',
    shortcut: 'g b',
    defaultOpen: true,
    children: <Button variant="ghost">Boards</Button>,
  },
};

export const IconOnly: Story = {
  args: {
    content: 'More actions',
    defaultOpen: true,
    children: (
      <Button
        variant="ghost"
        aria-label="More actions"
        icon={<Ellipsis />}
        className="w-8 px-0"
      />
    ),
  },
};

export const DisabledTrigger: Story = {
  args: {
    children: (
      <Button variant="secondary" icon={<ListFilter />} disabled>
        Filter
      </Button>
    ),
  },
};

export const Dark: Story = {
  args: { shortcut: 'f', defaultOpen: true },
  globals: { theme: 'dark' },
};
