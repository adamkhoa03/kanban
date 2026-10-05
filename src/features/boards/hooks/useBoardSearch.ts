import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { z } from 'zod';

export const DUE_FILTERS = ['overdue', 'today', 'week'] as const;

export type DueFilter = (typeof DUE_FILTERS)[number];

// What the board keeps in the URL, parsed once. A value that does not parse
// falls back on its own, so a stale `due` in a shared link does not also
// close the card.
const schema = z.object({
  card: z.uuid().optional().catch(undefined),
  label: z.array(z.string()),
  assignee: z.array(z.string()),
  due: z.enum(DUE_FILTERS).optional().catch(undefined),
  q: z.string().optional(),
});

export type BoardSearch = z.infer<typeof schema>;

type SetOptions = {
  // Replace the history entry instead of adding one, e.g. when closing
  replace?: boolean;
};

export type SetBoardSearch = (
  patch: Partial<BoardSearch>,
  options?: SetOptions,
) => void;

export function useBoardSearch() {
  const [params, setParams] = useSearchParams();

  const search = useMemo<BoardSearch>(
    () =>
      schema.parse({
        card: params.get('card') ?? undefined,
        label: params.getAll('label'),
        assignee: params.getAll('assignee'),
        due: params.get('due') ?? undefined,
        q: params.get('q') || undefined,
      }),
    [params],
  );

  const setSearch = useCallback<SetBoardSearch>(
    (patch, { replace = false } = {}) =>
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          for (const [key, value] of Object.entries(patch)) {
            next.delete(key);
            if (Array.isArray(value)) {
              for (const item of value) next.append(key, item);
            } else if (value !== undefined && value !== '') {
              next.set(key, String(value));
            }
          }
          return next;
        },
        { replace },
      ),
    [setParams],
  );

  return { search, setSearch };
}
