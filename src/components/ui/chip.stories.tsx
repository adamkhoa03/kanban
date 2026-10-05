import type { Meta, StoryObj } from '@storybook/react-vite';

import { Chip } from './chip';
import { LABEL_COLORS } from './label-colors';

const meta = {
  title: 'UI/Chip',
  component: Chip,
  args: { color: 'tomato', children: 'Bug' },
  argTypes: { color: { control: 'inline-radio', options: LABEL_COLORS } },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Removable: Story = {
  args: { onRemove: () => undefined },
};

export const AllColors: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      {LABEL_COLORS.map((color) => (
        <Chip key={color} color={color}>
          {color}
        </Chip>
      ))}
    </div>
  ),
};

export const Dark: Story = {
  ...AllColors,
  globals: { theme: 'dark' },
};
