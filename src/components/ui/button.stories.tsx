import type { Meta, StoryObj } from '@storybook/react-vite';
import { Plus } from 'lucide-react';

import { Button } from './button';

const meta = {
  title: 'UI/Button',
  component: Button,
  args: { children: 'Create' },
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['primary', 'secondary', 'ghost', 'danger'],
    },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: (args) => (
    <div className="flex items-center gap-2">
      <Button {...args} variant="primary" />
      <Button {...args} variant="secondary" />
      <Button {...args} variant="ghost" />
      <Button {...args} variant="danger">
        Delete
      </Button>
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-2">
      <Button {...args} size="sm" />
      <Button {...args} size="md" />
    </div>
  ),
};

export const WithIcon: Story = {
  args: { icon: <Plus />, children: 'Add card', variant: 'secondary' },
};

export const Loading: Story = {
  render: (args) => (
    <div className="flex items-center gap-2">
      <Button {...args} loading>
        Save
      </Button>
      <Button {...args} icon={<Plus />} variant="secondary" loading>
        Add card
      </Button>
    </div>
  ),
};

export const Disabled: Story = {
  render: (args) => (
    <div className="flex items-center gap-2">
      <Button {...args} variant="primary" disabled />
      <Button {...args} variant="secondary" disabled />
      <Button {...args} variant="ghost" disabled />
      <Button {...args} variant="danger" disabled>
        Delete
      </Button>
    </div>
  ),
};

export const AsLink: Story = {
  args: {
    asChild: true,
    variant: 'ghost',
    children: <a href="#boards">Go to boards</a>,
  },
};

export const Dark: Story = {
  ...Variants,
  globals: { theme: 'dark' },
};
