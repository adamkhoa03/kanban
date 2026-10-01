import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';

import { Button } from './button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './dialog';
import { Input } from './input';

type DemoProps = {
  size?: 'md' | 'lg';
  defaultOpen?: boolean;
  triggerDisabled?: boolean;
};

function CreateBoardDialog({ size, defaultOpen, triggerDisabled }: DemoProps) {
  return (
    <Dialog defaultOpen={defaultOpen}>
      <DialogTrigger asChild>
        <Button disabled={triggerDisabled}>Create board</Button>
      </DialogTrigger>
      <DialogContent size={size}>
        <DialogHeader>
          <DialogTitle>Create board</DialogTitle>
          <DialogDescription>
            A board holds the lists and cards for one project.
          </DialogDescription>
        </DialogHeader>
        <Input placeholder="Board name" />
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
          <Button>Create</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const meta = {
  title: 'UI/Dialog',
  component: CreateBoardDialog,
  argTypes: {
    size: { control: 'inline-radio', options: ['md', 'lg'] },
  },
} satisfies Meta<typeof CreateBoardDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Open: Story = {
  args: { defaultOpen: true },
};

export const Large: Story = {
  args: { defaultOpen: true, size: 'lg' },
};

export const DisabledTrigger: Story = {
  args: { triggerDisabled: true },
};

export const ReturnsFocus: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Create board' });
    await userEvent.click(trigger);

    // presence only: the first frame of dialog-in has opacity 0, so toBeVisible would be flaky
    const page = within(canvasElement.ownerDocument.body);
    await page.findByRole('dialog');

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page.queryByRole('dialog')).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

export const Dark: Story = {
  args: { defaultOpen: true },
  globals: { theme: 'dark' },
};
