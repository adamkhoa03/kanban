import type { Meta, StoryObj } from '@storybook/react-vite';

import { toast } from '@/lib/toast';

import { Button } from './button';
import { Toaster } from './toast';

function ToastPlayground() {
  return (
    <div className="flex gap-2">
      <Button
        variant="secondary"
        onClick={() => toast({ title: 'Link copied' })}
      >
        Default
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast({
            title: 'Card archived',
            action: { label: 'Undo', onClick: () => undefined },
          })
        }
      >
        With undo
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast({
            variant: 'error',
            title: "Couldn't move card. Try again.",
            description: 'The board may have changed in another tab.',
          })
        }
      >
        Error
      </Button>
      <Toaster />
    </div>
  );
}

const meta = {
  title: 'UI/Toast',
  component: ToastPlayground,
} satisfies Meta<typeof ToastPlayground>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Dark: Story = {
  globals: { theme: 'dark' },
};
