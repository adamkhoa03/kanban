import type { Meta, StoryObj } from '@storybook/react-vite';

import { Field } from './field';
import { Input } from './input';

const meta = {
  title: 'UI/Field',
  component: Field,
  args: {
    label: 'Email',
    htmlFor: 'email',
    className: 'w-80',
    children: <Input id="email" type="email" placeholder="you@example.com" />,
  },
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithError: Story = {
  args: {
    error: 'Enter a valid email address.',
    children: (
      <Input
        id="email"
        type="email"
        defaultValue="nope"
        invalid
        aria-describedby="email-error"
      />
    ),
  },
};

export const Dark: Story = {
  ...WithError,
  globals: { theme: 'dark' },
};
