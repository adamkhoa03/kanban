import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { useInlineEdit } from './useInlineEdit';

function Title({
  value,
  onCommit,
}: {
  value: string;
  onCommit: (v: string) => void;
}) {
  const edit = useInlineEdit({ value, onCommit });
  return edit.editing ? (
    <input aria-label="Title" {...edit.inputProps} />
  ) : (
    <button type="button" onClick={edit.start}>
      {value}
    </button>
  );
}

describe('useInlineEdit', () => {
  it('commits a changed, trimmed draft on Enter', async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(<Title value="To do" onCommit={onCommit} />);

    await user.click(screen.getByRole('button', { name: 'To do' }));
    const input = screen.getByRole('textbox', { name: 'Title' });
    expect(input).toHaveFocus();

    await user.clear(input);
    await user.type(input, '  Doing {Enter}');

    expect(onCommit).toHaveBeenCalledWith('Doing');
    expect(screen.getByRole('button', { name: 'To do' })).toBeInTheDocument();
  });

  it('commits on blur, but never an empty or unchanged value', async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(<Title value="To do" onCommit={onCommit} />);

    await user.click(screen.getByRole('button'));
    await user.clear(screen.getByRole('textbox'));
    await user.tab();
    expect(onCommit).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button'));
    await user.tab();
    expect(onCommit).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button'));
    await user.type(screen.getByRole('textbox'), ' soon');
    await user.tab();
    expect(onCommit).toHaveBeenCalledWith('To do soon');
  });

  it('drops the draft on Escape', async () => {
    const user = userEvent.setup();
    const onCommit = vi.fn();
    render(<Title value="To do" onCommit={onCommit} />);

    await user.click(screen.getByRole('button'));
    await user.type(screen.getByRole('textbox'), ' later{Escape}');

    expect(onCommit).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'To do' })).toBeInTheDocument();
  });
});
