import type { Meta, StoryObj } from '@storybook/react-vite';

import { Avatar } from './avatar';

// One name per label color, so the whole palette shows up
const PALETTE_NAMES = [
  'An Ly',
  'Tuan Kiet',
  'Quang Huy',
  'Hoang Nam',
  'Lan Anh',
  'Thu Trang',
  'Mai Linh',
  'Minh Khoa',
];

const PORTRAIT =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%233e63dd'/%3E%3Ccircle cx='32' cy='26' r='12' fill='%23c6d4f9'/%3E%3Cpath d='M10 64c2-14 11-22 22-22s20 8 22 22z' fill='%23c6d4f9'/%3E%3C/svg%3E";

const meta = {
  title: 'UI/Avatar',
  component: Avatar,
  args: { name: 'Minh Khoa' },
  argTypes: {
    size: { control: 'inline-radio', options: [20, 24, 32] },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-2">
      <Avatar {...args} size={20} />
      <Avatar {...args} size={24} />
      <Avatar {...args} size={32} />
    </div>
  ),
};

export const Palette: Story = {
  render: (args) => (
    <div className="flex items-center gap-2">
      {PALETTE_NAMES.map((name) => (
        <Avatar key={name} {...args} name={name} size={32} />
      ))}
    </div>
  ),
};

export const SingleWordName: Story = {
  args: { name: 'Khoa', size: 32 },
};

export const WithImage: Story = {
  args: { src: PORTRAIT, size: 32 },
};

export const BrokenImage: Story = {
  args: { src: '/missing-avatar.png', size: 32 },
};

export const Dark: Story = {
  ...Palette,
  globals: { theme: 'dark' },
};
