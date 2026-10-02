import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { TooltipProvider } from '@/components/ui/tooltip';
import { buildList } from '@/test/factories';

import { ListMenu } from './ListMenu';

const list = buildList({ title: 'To do' });

function renderMenu() {
  const onRename = vi.fn();
  const onDelete = vi.fn();
  render(
    <TooltipProvider>
      <ListMenu
        list={list}
        cardCount={3}
        onRename={onRename}
        onDelete={onDelete}
      />
    </TooltipProvider>,
  );
  return { onRename, onDelete };
}

describe('ListMenu', () => {
  it('starts a rename once the menu has closed', async () => {
    const user = userEvent.setup();
    const { onRename } = renderMenu();

    await user.click(screen.getByRole('button', { name: 'Actions for To do' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Rename' }));

    await waitFor(() => expect(onRename).toHaveBeenCalledOnce());
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('asks before deleting and reports the card count', async () => {
    const user = userEvent.setup();
    const { onDelete } = renderMenu();

    await user.click(screen.getByRole('button', { name: 'Actions for To do' }));
    await user.click(
      await screen.findByRole('menuitem', { name: 'Delete list' }),
    );

    const dialog = await screen.findByRole('alertdialog');
    expect(dialog).toHaveTextContent('Its 3 cards are deleted with it.');
    expect(onDelete).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(onDelete).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
  });
});
