import type { Meta, StoryObj } from '@storybook/react-vite';
import { Search } from 'lucide-react';
import { useState } from 'react';

import { Button } from './button';
import { Input } from './input';

const meta = {
  title: 'UI/Input',
  component: Input,
  args: { placeholder: 'Card title', className: 'w-64' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-2">
      <Input {...args} size="sm" />
      <Input {...args} size="md" />
    </div>
  ),
};

export const WithSlots: Story = {
  args: {
    placeholder: 'Search cards',
    startSlot: <Search />,
    endSlot: <kbd className="font-mono text-xs">/</kbd>,
  },
};

export const Invalid: Story = {
  args: { invalid: true, defaultValue: '' },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'Write spec' },
};

export const Controlled: Story = {
  render: function Render(args) {
    const [value, setValue] = useState('Write spec');
    return (
      <div className="flex flex-col gap-2">
        <Input
          {...args}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <span className="text-sm text-text-muted">
          {value.length} characters
        </span>
      </div>
    );
  },
};

export const NextToButton: Story = {
  render: (args) => (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <Input {...args} size="sm" />
        <Button size="sm">Add card</Button>
      </div>
      <div className="flex items-center gap-2">
        <Input {...args} size="md" />
        <Button size="md">Add card</Button>
      </div>
    </div>
  ),
};

export const Dark: Story = {
  ...WithSlots,
  globals: { theme: 'dark' },
};
