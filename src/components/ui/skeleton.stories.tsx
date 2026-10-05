import type { Meta, StoryObj } from '@storybook/react-vite';

import { Skeleton } from './skeleton';

const meta = {
  title: 'UI/Skeleton',
  component: Skeleton,
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

// The shape of a comment while the feed loads
export const Comment: Story = {
  render: () => (
    <div className="flex w-80 gap-2">
      <Skeleton className="size-8 rounded-full" />
      <div className="flex flex-1 flex-col gap-2 py-1">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-full" />
      </div>
    </div>
  ),
};

export const Dark: Story = {
  ...Comment,
  globals: { theme: 'dark' },
};
