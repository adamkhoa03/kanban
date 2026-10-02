import type { Meta, StoryObj } from '@storybook/react-vite';

import { Textarea } from './textarea';

const meta = {
  title: 'UI/Textarea',
  component: Textarea,
  args: { placeholder: 'Add a description…', className: 'w-80' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['outline', 'plain'] },
  },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Growing: Story = {
  args: {
    defaultValue:
      'Collect feedback from the first ten customers.\nWrite up the changes we want to ship before launch.\nShare the notes with the design team.',
  },
};

export const Overflowing: Story = {
  args: {
    defaultValue: Array.from(
      { length: 12 },
      (_, i) => `Line ${i + 1} of a long description`,
    ).join('\n'),
  },
};

// The card draws the frame; the textarea only brings the text
export const Plain: Story = {
  args: { variant: 'plain', placeholder: 'Card title', className: undefined },
  render: (args) => (
    <div className="w-64 rounded-md border border-accent-7 bg-gray-3 px-2.5 py-2">
      <Textarea {...args} />
    </div>
  ),
};

export const Invalid: Story = {
  args: { invalid: true, defaultValue: '' },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'Write spec' },
};

export const Dark: Story = {
  ...Growing,
  globals: { theme: 'dark' },
};
