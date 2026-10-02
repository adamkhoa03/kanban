import type { Meta, StoryObj } from '@storybook/react-vite';

import { AddListForm } from './AddListForm';

const meta = {
  title: 'Board/AddListForm',
  component: AddListForm,
  args: { onCreate: () => undefined },
  argTypes: {
    variant: { control: 'inline-radio', options: ['inline', 'empty'] },
  },
} satisfies Meta<typeof AddListForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Inline: Story = {};

export const EmptyBoard: Story = {
  args: { variant: 'empty' },
};

export const Dark: Story = {
  globals: { theme: 'dark' },
};
