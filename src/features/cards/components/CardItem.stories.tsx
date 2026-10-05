import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { useInlineEdit } from '@/hooks/useInlineEdit';
import { buildCard, buildLabel, buildProfile } from '@/test/factories';

import { CardItem } from './CardItem';
import { CardTitleEditor } from './CardTitleEditor';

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

// Everything a card can carry: labels, a due date, checklist progress, assignees
export const WithMeta: Story = {
  args: {
    card: buildCard({
      title: 'Polish drag and drop',
      dueAt: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
    }),
    meta: {
      labels: [
        buildLabel({ name: 'Bug', color: 'tomato' }),
        buildLabel({ name: 'Design', color: 'violet' }),
      ],
      assignees: [
        buildProfile({ displayName: 'Minh Khoa' }),
        buildProfile({ displayName: 'Demo User' }),
      ],
      checklist: { done: 2, total: 5 },
    },
  },
};

export const Overdue: Story = {
  args: {
    card: buildCard({
      title: 'Fix login redirect',
      dueAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    }),
    meta: { labels: [], assignees: [], checklist: { done: 5, total: 5 } },
  },
};

export const Placeholder: Story = {
  args: { placeholder: true },
};

export const Overlay: Story = {
  args: { overlay: true },
};

// Click the card to edit its title in place
export const Editing: Story = {
  render: function Render(args) {
    const [title, setTitle] = useState(args.card.title);
    const edit = useInlineEdit({ value: title, onCommit: setTitle });
    const card = { ...args.card, title };
    return edit.editing ? (
      <CardTitleEditor edit={edit} />
    ) : (
      <CardItem card={card} tabIndex={0} onClick={edit.start} />
    );
  },
};

export const Dark: Story = {
  globals: { theme: 'dark' },
};
