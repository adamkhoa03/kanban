import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { TooltipProvider } from '@/components/ui/tooltip';

import { AddListForm } from './AddListForm';

function renderForm() {
  const onCreate = vi.fn();
  render(
    <TooltipProvider>
      <AddListForm onCreate={onCreate} />
    </TooltipProvider>,
  );
  return onCreate;
}

describe('AddListForm', () => {
  it('adds the typed title on Enter and stays open for the next one', async () => {
    const user = userEvent.setup();
    const onCreate = renderForm();

    await user.click(screen.getByRole('button', { name: 'Add list' }));
    const input = screen.getByRole('textbox', { name: 'List title' });
    expect(input).toHaveFocus();

    await user.type(input, '  Later {Enter}');

    expect(onCreate).toHaveBeenCalledWith('Later');
    expect(input).toHaveValue('');
    expect(input).toBeInTheDocument();
  });

  it('ignores an empty title', async () => {
    const user = userEvent.setup();
    const onCreate = renderForm();

    await user.click(screen.getByRole('button', { name: 'Add list' }));
    await user.keyboard('{Enter}');

    expect(onCreate).not.toHaveBeenCalled();
  });

  it('closes on Escape and on the close button', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole('button', { name: 'Add list' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('textbox')).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Add list' }));
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('textbox')).toBeNull();
  });
});
