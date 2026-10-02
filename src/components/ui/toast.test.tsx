import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { toast } from '@/lib/toast';

import { Toaster } from './toast';
import { TooltipProvider } from './tooltip';

function renderToaster() {
  return render(
    <TooltipProvider>
      <Toaster />
    </TooltipProvider>,
  );
}

describe('Toaster', () => {
  it('shows a toast and removes it after the dismiss button', async () => {
    const user = userEvent.setup();
    renderToaster();

    act(() => {
      toast({ title: 'Link copied' });
    });

    expect(screen.getByText('Link copied')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    await waitFor(() =>
      expect(screen.queryByText('Link copied')).not.toBeInTheDocument(),
    );
  });

  it('runs the action and closes the toast', async () => {
    const user = userEvent.setup();
    const undo = vi.fn();
    renderToaster();

    act(() => {
      toast({
        title: 'Card archived',
        action: { label: 'Undo', onClick: undo },
      });
    });

    await user.click(screen.getByRole('button', { name: 'Undo' }));

    expect(undo).toHaveBeenCalledOnce();
    await waitFor(() =>
      expect(screen.queryByText('Card archived')).not.toBeInTheDocument(),
    );
  });
});
