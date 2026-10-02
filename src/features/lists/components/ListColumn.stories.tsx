import type { Meta, StoryObj } from '@storybook/react-vite';

import { CardItem } from '@/features/cards/components/CardItem';
import { buildCard, buildList } from '@/test/factories';

import { ListColumn, ListColumnBody } from './ListColumn';

const cards = [
  buildCard({ title: 'Write launch checklist' }),
  buildCard({ title: 'Fix login redirect' }),
  buildCard({ title: 'Polish drag and drop' }),
];

const meta = {
  title: 'Board/ListColumn',
  component: ListColumn,
  args: {
    list: buildList({ title: 'To do' }),
    count: cards.length,
    children: (
      <ListColumnBody>
        {cards.map((card) => (
          <CardItem key={card.id} card={card} />
        ))}
      </ListColumnBody>
    ),
  },
  decorators: [
    (Story) => (
      <div className="h-96">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ListColumn>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { count: 0, children: <ListColumnBody /> },
};

export const Overflowing: Story = {
  args: {
    count: 20,
    children: (
      <ListColumnBody>
        {Array.from({ length: 20 }, (_, i) => (
          <CardItem key={i} card={buildCard({ title: `Card ${i + 1}` })} />
        ))}
      </ListColumnBody>
    ),
  },
};

export const Dark: Story = {
  globals: { theme: 'dark' },
};
