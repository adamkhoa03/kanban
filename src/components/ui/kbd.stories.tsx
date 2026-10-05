import type { Meta, StoryObj } from '@storybook/react-vite';

import { Kbd, KbdSequence } from './kbd';

const meta = {
  title: 'UI/Kbd',
  component: Kbd,
  args: { children: 'n' },
} satisfies Meta<typeof Kbd>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sequence: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <KbdSequence keys="g b" />
      <KbdSequence keys="ctrl k" />
      <KbdSequence keys="esc" />
    </div>
  ),
};

export const Dark: Story = {
  ...Sequence,
  globals: { theme: 'dark' },
};
