import type { Meta, StoryObj } from '@storybook/react-vite';

import { AddCardForm } from './AddCardForm';

const meta = {
  title: 'Board/AddCardForm',
  component: AddCardForm,
  args: { onCreate: () => undefined },
  decorators: [
    (Story) => (
      <div className="flex w-68 flex-col rounded-lg bg-gray-2 p-2">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AddCardForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Dark: Story = {
  globals: { theme: 'dark' },
};
