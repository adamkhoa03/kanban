import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { Button } from './button';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from './dialog';

function CreateBoardDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Create board</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Create board</DialogTitle>
      </DialogContent>
    </Dialog>
  );
}

describe('Dialog', () => {
  it('returns focus to the trigger after closing with Escape', async () => {
    const user = userEvent.setup();
    render(<CreateBoardDialog />);

    const trigger = screen.getByRole('button', { name: 'Create board' });
    await user.click(trigger);
    expect(await screen.findByRole('dialog')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(trigger).toHaveFocus();
  });
});
