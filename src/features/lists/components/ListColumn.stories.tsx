import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { CardItem } from '@/features/cards/components/CardItem';
import { useInlineEdit } from '@/hooks/useInlineEdit';
import { buildCard, buildList } from '@/test/factories';

import { ListColumn, ListColumnBody, ListColumnHeader } from './ListColumn';
import { ListMenu } from './ListMenu';
import { ListTitle } from './ListTitle';

const cards = [
  buildCard({ title: 'Write launch checklist' }),
  buildCard({ title: 'Fix login redirect' }),
  buildCard({ title: 'Polish drag and drop' }),
];

type ColumnProps = { title: string; count: number };

// Header wired the way the board wires it: click or menu to rename, menu to delete
function Column({ title: initialTitle, count }: ColumnProps) {
  const [title, setTitle] = useState(initialTitle);
  const list = buildList({ title });
  const edit = useInlineEdit({ value: title, onCommit: setTitle });

  return (
    <ListColumn list={list}>
      <ListColumnHeader>
        <ListTitle title={title} edit={edit} />
        <Badge>{count}</Badge>
        <ListMenu
          list={list}
          cardCount={count}
          onRename={edit.start}
          onDelete={() => undefined}
        />
      </ListColumnHeader>
      <ListColumnBody>
        {cards.slice(0, count).map((card) => (
          <CardItem key={card.id} card={card} />
        ))}
      </ListColumnBody>
    </ListColumn>
  );
}

const meta = {
  title: 'Board/ListColumn',
  component: Column,
  args: { title: 'To do', count: cards.length },
  decorators: [
    (Story) => (
      <div className="flex h-96 items-start">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Column>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { count: 0 },
};

export const LongTitle: Story = {
  args: {
    title: 'Waiting on the design review before the launch checklist',
  },
};

export const Overflowing: Story = {
  render: (args) => (
    <ListColumn list={buildList({ title: args.title })}>
      <ListColumnHeader>
        <h2 className="min-w-0 flex-1 truncate text-base font-medium">
          {args.title}
        </h2>
        <Badge>20</Badge>
      </ListColumnHeader>
      <ListColumnBody>
        {Array.from({ length: 20 }, (_, i) => (
          <CardItem key={i} card={buildCard({ title: `Card ${i + 1}` })} />
        ))}
      </ListColumnBody>
    </ListColumn>
  ),
};

export const Dark: Story = {
  globals: { theme: 'dark' },
};
