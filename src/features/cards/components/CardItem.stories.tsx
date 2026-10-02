import type { Meta, StoryObj } from '@storybook/react-vite';

import { buildCard } from '@/test/factories';

import { CardItem } from './CardItem';

const meta = {
  title: 'Board/CardItem',
  component: CardItem,
  args: { card: buildCard() },
  decorators: [
    (Story) => (
      <div className="w-64 rounded-lg bg-gray-2 p-2">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LongTitle: Story = {
  args: {
    card: buildCard({
      title:
        'Review the onboarding flow with the design team, collect feedback from the first ten customers and write up the changes we want to ship before launch',
    }),
  },
};

export const Placeholder: Story = {
  args: { placeholder: true },
};

export const Overlay: Story = {
  args: { overlay: true },
};

export const Dark: Story = {
  globals: { theme: 'dark' },
};
