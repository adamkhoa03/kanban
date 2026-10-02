import type { Meta, StoryObj } from '@storybook/react-vite';

import { buildCard } from '@/test/factories';

import { CardItem } from './CardItem';
import { CardMenu } from './CardMenu';

const card = buildCard();

// On the board the trigger only shows on hover; here it stays visible
function CardWithMenu() {
  return (
    <div className="relative w-64">
      <CardItem card={card} />
      <CardMenu
        card={card}
        className="absolute top-1 right-1"
        onRename={() => undefined}
        onArchive={() => undefined}
        onDelete={() => undefined}
      />
    </div>
  );
}

const meta = {
  title: 'Board/CardMenu',
  component: CardWithMenu,
  decorators: [
    (Story) => (
      <div className="rounded-lg bg-gray-2 p-2">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CardWithMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Dark: Story = {
  globals: { theme: 'dark' },
};
