import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { ColorPicker } from './color-picker';
import type { LabelColor } from './label-colors';

function Picker({ allowNone }: { allowNone?: boolean }) {
  const [value, setValue] = useState<LabelColor | null>('grass');
  return (
    <div className="flex flex-col gap-3">
      <ColorPicker value={value} onChange={setValue} allowNone={allowNone} />
      <span className="text-sm text-text-muted">{value ?? 'no color'}</span>
    </div>
  );
}

const meta = {
  title: 'UI/ColorPicker',
  component: Picker,
} satisfies Meta<typeof Picker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithNone: Story = {
  args: { allowNone: true },
};

export const Dark: Story = {
  ...WithNone,
  globals: { theme: 'dark' },
};
