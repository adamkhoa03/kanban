import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { Checkbox } from './checkbox';

const meta = {
  title: 'UI/Checkbox',
  component: Checkbox,
  args: { 'aria-label': 'Write spec' },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Checked: Story = {
  args: { defaultChecked: true },
};

export const Disabled: Story = {
  render: (args) => (
    <div className="flex gap-3">
      <Checkbox {...args} disabled />
      <Checkbox {...args} disabled defaultChecked />
    </div>
  ),
};

// As it sits in a checklist row
export const InRow: Story = {
  render: function Render(args) {
    const [done, setDone] = useState(false);
    return (
      <label className="flex w-64 cursor-pointer items-center gap-2 text-base">
        <Checkbox
          {...args}
          checked={done}
          onCheckedChange={(v) => setDone(v === true)}
        />
        <span className={done ? 'text-text-muted line-through' : undefined}>
          Write spec
        </span>
      </label>
    );
  },
};

export const Dark: Story = {
  ...InRow,
  globals: { theme: 'dark' },
};
