import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Avatar } from './avatar';

describe('Avatar', () => {
  it('shows the initials of the first and last word', () => {
    render(<Avatar name="Minh Khoa" />);
    expect(screen.getByRole('img', { name: 'Minh Khoa' })).toHaveTextContent(
      'MK',
    );
  });

  it('shows the first two letters of a single word', () => {
    render(<Avatar name="Khoa" />);
    expect(screen.getByRole('img', { name: 'Khoa' })).toHaveTextContent('KH');
  });

  it('gives the same name the same color', () => {
    render(
      <>
        <Avatar name="Lan Anh" data-testid="first" />
        <Avatar name="Lan Anh" data-testid="second" />
        <Avatar name="Thu Trang" data-testid="other" />
      </>,
    );

    const colorOf = (id: string) =>
      [...screen.getByTestId(id).classList].filter((c) => c.startsWith('bg-'));
    expect(colorOf('first')).toEqual(colorOf('second'));
    expect(colorOf('first')).not.toEqual(colorOf('other'));
  });
});
