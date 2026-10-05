import type { Meta, StoryObj } from '@storybook/react-vite';

import { Separator } from './separator';

const meta = {
  title: 'UI/Separator',
  component: Separator,
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Horizontal: Story = {
  render: () => (
    <div className="flex w-60 flex-col gap-3 text-base">
      <span>Assignees</span>
      <Separator />
      <span>Archive</span>
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <div className="flex h-5 items-center gap-3 text-base">
      <span>Boards</span>
      <Separator orientation="vertical" />
      <span>Product launch</span>
    </div>
  ),
};
