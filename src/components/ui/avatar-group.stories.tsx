import type { Meta, StoryObj } from '@storybook/react-vite';

import { AvatarGroup } from './avatar-group';

const people = [
  { id: '1', name: 'Minh Khoa' },
  { id: '2', name: 'Demo User' },
  { id: '3', name: 'Ada Lovelace' },
  { id: '4', name: 'Grace Hopper' },
  { id: '5', name: 'Linus Torvalds' },
];

const meta = {
  title: 'UI/AvatarGroup',
  component: AvatarGroup,
  args: { people: people.slice(0, 2), size: 20 },
  argTypes: { size: { control: 'inline-radio', options: [20, 24, 32] } },
} satisfies Meta<typeof AvatarGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Overflowing: Story = {
  args: { people, max: 3, size: 24 },
};

export const Dark: Story = {
  ...Overflowing,
  globals: { theme: 'dark' },
};
