import { useMutation } from '@tanstack/react-query';
import { screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderHookWithProviders } from '@/test/render';

function useFailingMutation(errorMessage?: string) {
  return useMutation({
    mutationFn: () => Promise.reject(new Error('boom')),
    meta: errorMessage ? { errorMessage } : undefined,
  });
}

describe('createQueryClient', () => {
  // The dev-only console.error of the failure is expected here
  afterEach(() => vi.restoreAllMocks());

  it('shows a failed mutation as an error toast with the message the hook named', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { result } = renderHookWithProviders(() =>
      useFailingMutation("Couldn't move card. Try again."),
    );

    result.current.mutate();

    expect(
      await screen.findByText("Couldn't move card. Try again."),
    ).toBeInTheDocument();
    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it('falls back to a generic message when the hook names none', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { result } = renderHookWithProviders(() => useFailingMutation());

    result.current.mutate();

    expect(
      await screen.findByText('Something went wrong. Try again.'),
    ).toBeInTheDocument();
  });
});
