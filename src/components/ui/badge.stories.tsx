import type { Meta, StoryObj } from '@storybook/react-vite';

import { Badge } from './badge';

const meta = {
  title: 'UI/Badge',
  component: Badge,
  args: { children: 4 },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Count: Story = {};

export const WideCount: Story = {
  args: { children: 128 },
};

export const InText: Story = {
  render: (args) => (
    <span className="flex items-center gap-2 text-base font-medium">
      To do <Badge {...args} />
    </span>
  ),
};

export const Dark: Story = {
  ...InText,
  globals: { theme: 'dark' },
};
