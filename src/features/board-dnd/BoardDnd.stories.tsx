import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { moveCard } from '@/features/cards';
import { buildBoardDetail, buildCard, buildList } from '@/test/factories';

import { BoardColumn } from './BoardColumn';
import { BoardDndContext } from './BoardDndContext';
import { useDragHandlers } from './useDragHandlers';

const todo = buildList({ id: 'todo', title: 'To do', position: 'a0' });
const doing = buildList({ id: 'doing', title: 'Doing', position: 'a1' });
const done = buildList({ id: 'done', title: 'Done', position: 'a2' });

const initialBoard = buildBoardDetail({
  lists: [todo, doing, done],
  cards: [
    buildCard({
      listId: 'todo',
      title: 'Write launch checklist',
      position: 'a0',
    }),
    buildCard({ listId: 'todo', title: 'Fix login redirect', position: 'a1' }),
    buildCard({ listId: 'todo', title: 'Draft release notes', position: 'a2' }),
    buildCard({
      listId: 'doing',
      title: 'Polish drag and drop',
      position: 'a0',
    }),
  ],
});

// Drag cards around; moves are applied to local state through the same reducer the app uses
function Playground() {
  const [board, setBoard] = useState(initialBoard);
  const dnd = useDragHandlers({
    board,
    onMove: (input) => setBoard((current) => moveCard(current, input)),
  });

  return (
    <BoardDndContext activeCard={dnd.activeCard} handlers={dnd.handlers}>
      <div className="flex h-96 gap-3">
        {board.lists.map((list) => (
          <BoardColumn
            key={list.id}
            list={list}
            cards={dnd.groups.get(list.id) ?? []}
          />
        ))}
      </div>
    </BoardDndContext>
  );
}

const meta = {
  title: 'Board/DragAndDrop',
  component: Playground,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Playground>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Dark: Story = {
  globals: { theme: 'dark' },
};
