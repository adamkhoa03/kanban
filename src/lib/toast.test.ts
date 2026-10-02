import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { dismissToast, toast, useToasts } from './toast';

describe('toast store', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('keeps toasts in order and defaults to the plain variant', () => {
    const { result } = renderHook(() => useToasts());

    act(() => {
      toast({ title: 'Link copied' });
      toast({ title: "Couldn't move card. Try again.", variant: 'error' });
    });

    expect(
      result.current.map((item) => [item.title, item.variant, item.open]),
    ).toEqual([
      ['Link copied', 'default', true],
      ["Couldn't move card. Try again.", 'error', true],
    ]);
  });

  it('closes first, then drops the toast once the exit animation has run', () => {
    const { result } = renderHook(() => useToasts());
    let id = 0;
    act(() => {
      id = toast({ title: 'Link copied' });
    });

    act(() => dismissToast(id));
    expect(result.current).toEqual([
      expect.objectContaining({ id, open: false }),
    ]);

    act(() => {
      vi.advanceTimersByTime(120);
    });
    expect(result.current).toEqual([]);
  });

  it('ignores a dismiss for a toast that is already closing', () => {
    const { result } = renderHook(() => useToasts());
    let id = 0;
    act(() => {
      id = toast({ title: 'Link copied' });
    });

    act(() => {
      dismissToast(id);
      dismissToast(id);
      dismissToast(999);
    });
    act(() => {
      vi.advanceTimersByTime(120);
    });

    expect(result.current).toEqual([]);
  });
});
