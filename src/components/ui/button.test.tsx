import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Button } from './button';

describe('Button', () => {
  it('renders the child element when asChild is set', () => {
    render(
      <Button asChild>
        <a href="/boards">Go to boards</a>
      </Button>,
    );

    const link = screen.getByRole('link', { name: 'Go to boards' });
    expect(link).toHaveAttribute('href', '/boards');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('blocks interaction while loading but keeps the label in the layout', () => {
    render(<Button loading>Save</Button>);

    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveTextContent('Save');
  });
});
