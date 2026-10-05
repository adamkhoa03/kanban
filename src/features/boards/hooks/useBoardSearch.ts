import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { z } from 'zod';

// What the board keeps in the URL, parsed once; the filters of week 5 join here
const schema = z.object({
  card: z.uuid().optional(),
});

export type BoardSearch = z.infer<typeof schema>;

const EMPTY: BoardSearch = {};

type SetOptions = {
  // Replace the history entry instead of adding one, e.g. when closing
  replace?: boolean;
};

export function useBoardSearch() {
  const [params, setParams] = useSearchParams();

  const search = useMemo<BoardSearch>(() => {
    const parsed = schema.safeParse({ card: params.get('card') ?? undefined });
    return parsed.success ? parsed.data : EMPTY;
  }, [params]);

  const setSearch = useCallback(
    (patch: Partial<BoardSearch>, { replace = false }: SetOptions = {}) =>
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          for (const [key, value] of Object.entries(patch)) {
            next.delete(key);
            if (value !== undefined) next.set(key, String(value));
          }
          return next;
        },
        { replace },
      ),
    [setParams],
  );

  return { search, setSearch };
}
